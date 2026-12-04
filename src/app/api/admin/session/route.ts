import { NextRequest, NextResponse } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  attachAdminSessionCookie,
  clearAdminSessionCookie,
  createSessionToken,
  isSameOriginRequest,
  verifyAccessKey,
  verifySessionToken,
} from "@/lib/admin-auth";
import { enforceRateLimit } from "@/lib/rate-limit";
import { getClientIp, logSecurityEvent } from "@/lib/security-log";
import { PayloadTooLargeError, readJsonWithLimit } from "@/lib/validation";

export async function GET(request: NextRequest) {
  const token = request.cookies.get(ADMIN_COOKIE_NAME)?.value;
  return NextResponse.json({ authenticated: verifySessionToken(token) });
}

export async function POST(request: NextRequest) {
  const limited = await enforceRateLimit(request, "admin_login", 5, 15 * 60_000);
  if (limited) return limited;

  const ip = getClientIp(request);

  if (!isSameOriginRequest(request)) {
    logSecurityEvent({
      event: "forbidden_csrf",
      ip,
      path: "/api/admin/session",
      status: 403,
      detail: "cross_origin_login_blocked",
    });
    return NextResponse.json(
      { error: "Forbidden: cross-origin request rejected." },
      { status: 403 },
    );
  }

  try {
    const body = await readJsonWithLimit<{ accessKey?: unknown }>(request, 4096);
    const accessKey =
      typeof body.accessKey === "string" ? body.accessKey.slice(0, 256) : "";

    if (!accessKey || !verifyAccessKey(accessKey)) {
      logSecurityEvent({
        event: "auth_failed",
        ip,
        path: "/api/admin/session",
        status: 401,
        detail: "invalid_admin_access_key",
      });
      return NextResponse.json(
        { error: "Invalid Trade Desk access key." },
        { status: 401 },
      );
    }

    const token = createSessionToken();
    const response = NextResponse.json({ authenticated: true });
    attachAdminSessionCookie(response, token);

    logSecurityEvent({
      event: "auth_success",
      ip,
      path: "/api/admin/session",
      status: 200,
    });
    return response;
  } catch (err) {
    if (err instanceof PayloadTooLargeError) {
      logSecurityEvent({
        event: "payload_too_large",
        ip,
        path: "/api/admin/session",
        status: 413,
      });
      return NextResponse.json(
        { error: "Request payload too large." },
        { status: 413 },
      );
    }
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 },
    );
  }
}

export async function DELETE(request: NextRequest) {
  const ip = getClientIp(request);
  if (!isSameOriginRequest(request)) {
    return NextResponse.json(
      { error: "Forbidden: cross-origin request rejected." },
      { status: 403 },
    );
  }
  const response = NextResponse.json({ authenticated: false });
  clearAdminSessionCookie(response);
  logSecurityEvent({
    event: "auth_logout",
    ip,
    path: "/api/admin/session",
    status: 200,
  });
  return response;
}
