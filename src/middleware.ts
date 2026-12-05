import { NextRequest, NextResponse } from "next/server";

const SENSITIVE_PATH_PATTERNS = [
  /^\/\.env/i,
  /^\/\.git/i,
  /^\/scripts(\/|$)/i,
  /\.(sql|bak|backup|dump|pem|key)$/i,
];

function generateNonce(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function safeEqualString(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

function getSafeCdnOrigin(): string | null {
  const raw = (process.env.NEXT_PUBLIC_CDN_URL ?? "").trim();
  if (!raw) return null;
  try {
    const parsed = new URL(raw);
    return parsed.protocol === "https:" ? parsed.origin : null;
  } catch {
    return null;
  }
}

function buildCspHeader(nonce: string): string {
  const cdnOrigin = getSafeCdnOrigin();
  const imgSources = [
    "'self'",
    "https://nddvrplgtjtepesufmog.supabase.co",
    "https://lh3.googleusercontent.com",
    ...(cdnOrigin ? [cdnOrigin] : []),
    "data:",
    "blob:",
  ].join(" ");

  const connectSources = [
    "'self'",
    "https://nddvrplgtjtepesufmog.supabase.co",
    ...(cdnOrigin ? [cdnOrigin] : []),
  ].join(" ");

  return [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${process.env.NODE_ENV !== "production" ? " 'unsafe-eval'" : ""}`,
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com data:",
    `img-src ${imgSources}`,
    `connect-src ${connectSources}`,
    "frame-src 'self' https://maps.google.com https://www.google.com",
    "object-src 'none'",
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join("; ");
}

function applySecurityHeaders(
  response: NextResponse,
  nonce: string,
): NextResponse {
  response.headers.set("Content-Security-Policy", buildCspHeader(nonce));
  response.headers.set(
    "Strict-Transport-Security",
    "max-age=31536000; includeSubDomains; preload",
  );
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  response.headers.set(
    "Permissions-Policy",
    "camera=(), microphone=(), geolocation=()",
  );
  return response;
}

function isAllowedCorsOrigin(origin: string, host: string | null): boolean {
  try {
    const parsed = new URL(origin);
    if (host && parsed.host === host) return true;
    const allowedEnv = (process.env.ALLOWED_ORIGINS ?? "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    if (allowedEnv.includes(origin)) return true;
    if (
      process.env.NODE_ENV !== "production" &&
      (parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1")
    ) {
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const nonce = generateNonce();

  // 1. Block sensitive dotfiles, backups, and internal script paths
  if (SENSITIVE_PATH_PATTERNS.some((re) => re.test(pathname))) {
    return applySecurityHeaders(
      new NextResponse("Not Found", { status: 404 }),
      nonce,
    );
  }

  const host = request.headers.get("host") ?? "";
  const isLocalhost =
    host.startsWith("localhost") ||
    host.startsWith("127.0.0.1") ||
    host.startsWith("[::1]");

  // 2. Railway Origin-Bypass Protection (lock production traffic strictly to Cloudflare)
  const originVerifySecret = (process.env.CF_ORIGIN_VERIFY_SECRET ?? "").trim();
  if (
    originVerifySecret &&
    process.env.NODE_ENV === "production" &&
    !isLocalhost &&
    pathname !== "/api/health"
  ) {
    const provided = request.headers.get("x-cf-origin-verify") ?? "";
    if (!provided || !safeEqualString(provided, originVerifySecret)) {
      return applySecurityHeaders(
        NextResponse.json(
          { error: "Direct origin access forbidden." },
          { status: 403 },
        ),
        nonce,
      );
    }
  }

  // 3. Enforce HTTPS redirect in production without looping behind Cloudflare Full (strict)
  const forwardedProto = request.headers.get("x-forwarded-proto");
  const cfVisitor = request.headers.get("cf-visitor") ?? "";
  const isCfHttps = cfVisitor.includes('"https"');
  if (
    process.env.NODE_ENV === "production" &&
    !isLocalhost &&
    forwardedProto === "http" &&
    !isCfHttps
  ) {
    const httpsUrl = request.nextUrl.clone();
    httpsUrl.protocol = "https:";
    return applySecurityHeaders(NextResponse.redirect(httpsUrl, 308), nonce);
  }

  // Forward per-request CSP nonce to Next.js Server Components
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-nonce", nonce);

  // 4. Strict CORS enforcement on /api/*
  if (pathname.startsWith("/api/")) {
    const origin = request.headers.get("origin");
    if (origin) {
      if (!isAllowedCorsOrigin(origin, host)) {
        return applySecurityHeaders(
          NextResponse.json(
            { error: "CORS origin not allowed." },
            { status: 403 },
          ),
          nonce,
        );
      }

      if (request.method === "OPTIONS") {
        const preflight = new NextResponse(null, { status: 204 });
        preflight.headers.set("Access-Control-Allow-Origin", origin);
        preflight.headers.set(
          "Access-Control-Allow-Methods",
          "GET, POST, DELETE, OPTIONS",
        );
        preflight.headers.set(
          "Access-Control-Allow-Headers",
          "Content-Type, Authorization",
        );
        preflight.headers.set("Vary", "Origin");
        return applySecurityHeaders(preflight, nonce);
      }

      const res = NextResponse.next({
        request: { headers: requestHeaders },
      });
      res.headers.set("Access-Control-Allow-Origin", origin);
      res.headers.set("Vary", "Origin");
      return applySecurityHeaders(res, nonce);
    }
  }

  return applySecurityHeaders(
    NextResponse.next({
      request: { headers: requestHeaders },
    }),
    nonce,
  );
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
