import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getClientIp, logSecurityEvent } from "@/lib/security-log";
import { getSupabaseAdmin } from "@/lib/supabase";

interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSec: number;
}

interface Bucket {
  timestamps: number[];
}

const memoryBuckets = new Map<string, Bucket>();
let lastPruneAt = Date.now();

function pruneStaleBuckets(now: number, maxAgeMs: number): void {
  if (now - lastPruneAt < 60_000) return;
  lastPruneAt = now;
  for (const [key, bucket] of memoryBuckets.entries()) {
    const fresh = bucket.timestamps.filter((t) => now - t < maxAgeMs);
    if (fresh.length === 0) {
      memoryBuckets.delete(key);
    } else {
      bucket.timestamps = fresh;
    }
  }
}

function checkMemoryRateLimit(
  key: string,
  limit: number,
  windowMs: number,
): RateLimitResult {
  const now = Date.now();
  pruneStaleBuckets(now, Math.max(windowMs, 15 * 60_000));

  const existing = memoryBuckets.get(key) ?? { timestamps: [] };
  const valid = existing.timestamps.filter((t) => now - t < windowMs);

  if (valid.length >= limit) {
    const oldest = valid[0] ?? now;
    const retryAfterSec = Math.max(
      1,
      Math.ceil((oldest + windowMs - now) / 1000),
    );
    existing.timestamps = valid;
    memoryBuckets.set(key, existing);
    return { allowed: false, remaining: 0, retryAfterSec };
  }

  valid.push(now);
  existing.timestamps = valid;
  memoryBuckets.set(key, existing);
  return {
    allowed: true,
    remaining: Math.max(0, limit - valid.length),
    retryAfterSec: 0,
  };
}

async function checkUpstashRateLimit(
  key: string,
  limit: number,
  windowMs: number,
): Promise<RateLimitResult | null> {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;

  try {
    const redisKey = `rl:${key}`;
    const res = await fetch(`${url.replace(/\/$/, "")}/pipeline`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify([
        ["INCR", redisKey],
        ["PTTL", redisKey],
      ]),
    });

    if (!res.ok) return null;
    const data = (await res.json()) as Array<{ result?: number }>;
    const count = Number(data[0]?.result ?? 1);
    let pttl = Number(data[1]?.result ?? -1);

    if (count === 1 || pttl < 0) {
      await fetch(`${url.replace(/\/$/, "")}/pexpire/${encodeURIComponent(redisKey)}/${windowMs}`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      pttl = windowMs;
    }

    if (count > limit) {
      return {
        allowed: false,
        remaining: 0,
        retryAfterSec: Math.max(1, Math.ceil(pttl / 1000)),
      };
    }

    return {
      allowed: true,
      remaining: Math.max(0, limit - count),
      retryAfterSec: 0,
    };
  } catch {
    return null;
  }
}

async function checkSupabaseRateLimit(
  key: string,
  limit: number,
  windowMs: number,
): Promise<RateLimitResult | null> {
  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.SUPABASE_SERVICE_ROLE_KEY
  ) {
    return null;
  }

  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase.rpc("check_rate_limit", {
      p_key: key,
      p_limit: limit,
      p_window_ms: windowMs,
    });

    if (error || !Array.isArray(data) || data.length === 0) {
      return null;
    }

    const row = data[0] as {
      allowed: boolean;
      remaining: number;
      retry_after_sec: number;
    };
    return {
      allowed: Boolean(row.allowed),
      remaining: Number(row.remaining ?? 0),
      retryAfterSec: Number(row.retry_after_sec ?? 0),
    };
  } catch {
    return null;
  }
}

export async function checkRateLimit(
  key: string,
  limit: number,
  windowMs: number,
): Promise<RateLimitResult> {
  const upstash = await checkUpstashRateLimit(key, limit, windowMs);
  if (upstash) return upstash;

  const db = await checkSupabaseRateLimit(key, limit, windowMs);
  if (db) return db;

  // Local development / offline fallback
  return checkMemoryRateLimit(key, limit, windowMs);
}

export async function enforceRateLimit(
  request: NextRequest,
  bucketName: string,
  limit: number,
  windowMs: number,
): Promise<NextResponse | null> {
  const ip = getClientIp(request);
  const result = await checkRateLimit(`${bucketName}:${ip}`, limit, windowMs);
  if (result.allowed) return null;

  logSecurityEvent({
    event: "rate_limit_exceeded",
    ip,
    path: request.nextUrl.pathname,
    status: 429,
    detail: `bucket=${bucketName}`,
  });

  return NextResponse.json(
    {
      error: "Too many requests. Please wait a moment and try again.",
      retryAfterSec: result.retryAfterSec,
    },
    {
      status: 429,
      headers: {
        "Retry-After": String(result.retryAfterSec),
      },
    },
  );
}
