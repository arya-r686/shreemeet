import crypto from "node:crypto";
import { isIP } from "node:net";
import type { NextRequest } from "next/server";

export type SecurityEventType =
  | "auth_failed"
  | "auth_success"
  | "auth_logout"
  | "unauthorized_access"
  | "forbidden_csrf"
  | "rate_limit_exceeded"
  | "admin_mutation"
  | "validation_rejected"
  | "bot_honeypot_triggered"
  | "payload_too_large"
  | "server_error";

const SENSITIVE_KEY_RE =
  /authorization|cookie|password|token|secret|key|apikey|service_role/i;

export function sanitizeForLog(value: unknown, depth = 0): unknown {
  if (depth > 4) return "[TRUNCATED]";
  if (value === null || value === undefined) return value;
  if (typeof value === "string") {
    return value.length > 300 ? `${value.slice(0, 300)}...[TRUNCATED]` : value;
  }
  if (typeof value === "number" || typeof value === "boolean") return value;
  if (value instanceof Error) {
    return {
      name: value.name,
      message: sanitizeForLog(value.message, depth + 1),
    };
  }
  if (Array.isArray(value)) {
    return value.slice(0, 20).map((item) => sanitizeForLog(item, depth + 1));
  }
  if (typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      out[k] = SENSITIVE_KEY_RE.test(k)
        ? "[REDACTED]"
        : sanitizeForLog(v, depth + 1);
    }
    return out;
  }
  return String(value);
}

function normalizeValidIp(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const candidate = raw.trim();
  if (!candidate || candidate.length > 45) return null;
  return isIP(candidate) !== 0 ? candidate : null;
}

export function getClientIp(request: NextRequest | Request): string {
  // Trust cf-connecting-ip only when request arrived via Cloudflare (cf-ray present)
  // or origin lock is active, preventing direct-origin header spoofing.
  const hasCfRay = Boolean(request.headers.get("cf-ray"));
  const cfVerifyConfigured = Boolean(process.env.CF_ORIGIN_VERIFY_SECRET);
  if (hasCfRay || cfVerifyConfigured) {
    const cfIp = normalizeValidIp(request.headers.get("cf-connecting-ip"));
    if (cfIp) return cfIp;
  }

  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = normalizeValidIp(forwarded.split(",")[0]);
    if (first) return first;
  }

  const realIp = normalizeValidIp(request.headers.get("x-real-ip"));
  if (realIp) return realIp;

  return "unknown";
}

export function createErrorRef(): string {
  return `ERR-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;
}

export function logSecurityEvent(params: {
  event: SecurityEventType;
  ip: string;
  path: string;
  status: number;
  detail?: string;
  referenceId?: string;
}): void {
  const entry = sanitizeForLog({
    ts: new Date().toISOString(),
    level: params.status >= 500 ? "error" : "warn",
    ...params,
  });
  if (params.status >= 500) {
    console.error("[SECURITY]", JSON.stringify(entry));
  } else {
    console.warn("[SECURITY]", JSON.stringify(entry));
  }
}

export function logServerError(
  route: string,
  referenceId: string,
  err: unknown,
): void {
  console.error(
    `[API ${route}] ${referenceId}`,
    JSON.stringify(sanitizeForLog(err)),
  );
}
