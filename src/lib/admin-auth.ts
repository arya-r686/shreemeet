import crypto from "node:crypto";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { validateServerEnv } from "@/lib/env";
import { getClientIp, logSecurityEvent } from "@/lib/security-log";

export const ADMIN_COOKIE_NAME = "sm_admin_session";
const SESSION_TTL_SECONDS = 4 * 60 * 60; // 4 hours

function getSessionSecret(): string {
  validateServerEnv();
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!secret || !/^[0-9a-f]{64}$/i.test(secret)) {
    throw new Error("Missing or weak ADMIN_SESSION_SECRET");
  }
  return secret;
}

function getAdminAccessKey(): string {
  validateServerEnv();
  const key = process.env.ADMIN_ACCESS_KEY;
  if (!key || key.length < 32) {
    throw new Error("Missing or weak ADMIN_ACCESS_KEY");
  }
  return key;
}

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function verifyAccessKey(candidate: string): boolean {
  try {
    const expected = getAdminAccessKey();
    return safeEqual(candidate.trim(), expected);
  } catch {
    return false;
  }
}

export function createSessionToken(): string {
  const secret = getSessionSecret();
  const payload = {
    role: "admin",
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
    jti: crypto.randomBytes(8).toString("hex"),
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = crypto
    .createHmac("sha256", secret)
    .update(payloadB64)
    .digest("base64url");
  return `${payloadB64}.${sig}`;
}

export function verifySessionToken(token: string | undefined): boolean {
  if (!token) return false;
  try {
    const secret = getSessionSecret();
    const parts = token.split(".");
    if (parts.length !== 2) return false;
    const [payloadB64, sigB64] = parts;
    if (!payloadB64 || !sigB64) return false;

    const expectedSig = crypto
      .createHmac("sha256", secret)
      .update(payloadB64)
      .digest("base64url");

    if (!safeEqual(sigB64, expectedSig)) return false;

    const parsed = JSON.parse(
      Buffer.from(payloadB64, "base64url").toString("utf8"),
    ) as { role?: string; exp?: number };

    if (parsed.role !== "admin") return false;
    if (typeof parsed.exp !== "number") return false;
    if (parsed.exp < Math.floor(Date.now() / 1000)) return false;
    return true;
  } catch {
    return false;
  }
}

export function isSameOriginRequest(request: NextRequest): boolean {
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  if (!origin) {
    // Allow same-origin requests where browser omits Origin on GET, or check Referer on mutations
    const referer = request.headers.get("referer");
    if (!referer || !host) return request.method === "GET";
    try {
      return new URL(referer).host === host;
    } catch {
      return false;
    }
  }
  if (!host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export function requireAdmin(request: NextRequest): NextResponse | null {
  const ip = getClientIp(request);
  const authHeader = request.headers.get("authorization");

  // 1. Stateless Bearer token auth (not vulnerable to CSRF)
  if (authHeader && authHeader.startsWith("Bearer ")) {
    const token = authHeader.slice(7).trim();
    if (verifyAccessKey(token)) {
      return null;
    }
    logSecurityEvent({
      event: "unauthorized_access",
      ip,
      path: request.nextUrl.pathname,
      status: 403,
      detail: "invalid_bearer_token",
    });
    return NextResponse.json(
      { error: "Forbidden: invalid admin credentials." },
      { status: 403 },
    );
  }

  // 2. Cookie-based admin session
  const sessionCookie = request.cookies.get(ADMIN_COOKIE_NAME)?.value;
  if (!verifySessionToken(sessionCookie)) {
    logSecurityEvent({
      event: "unauthorized_access",
      ip,
      path: request.nextUrl.pathname,
      status: 401,
      detail: "missing_or_expired_admin_session",
    });
    return NextResponse.json(
      { error: "Authentication required for admin access." },
      { status: 401 },
    );
  }

  // CSRF check for cookie-authenticated state-changing requests
  if (request.method !== "GET" && request.method !== "HEAD") {
    if (!isSameOriginRequest(request)) {
      logSecurityEvent({
        event: "forbidden_csrf",
        ip,
        path: request.nextUrl.pathname,
        status: 403,
        detail: "cross_origin_cookie_mutation_blocked",
      });
      return NextResponse.json(
        { error: "Forbidden: cross-origin state-changing request rejected." },
        { status: 403 },
      );
    }
  }

  return null;
}

export function attachAdminSessionCookie(
  response: NextResponse,
  token: string,
): void {
  response.cookies.set(ADMIN_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export function clearAdminSessionCookie(response: NextResponse): void {
  response.cookies.set(ADMIN_COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}
