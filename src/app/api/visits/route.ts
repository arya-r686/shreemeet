import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { createVisit, listVisits } from "@/lib/quotes-store";
import { enforceRateLimit } from "@/lib/rate-limit";
import {
  createErrorRef,
  getClientIp,
  logSecurityEvent,
  logServerError,
} from "@/lib/security-log";
import {
  cleanText,
  isValidIsoDate,
  isValidPhoneRequired,
  PayloadTooLargeError,
  readJsonWithLimit,
} from "@/lib/validation";

export async function GET(request: NextRequest) {
  const authError = requireAdmin(request);
  if (authError) return authError;

  const limited = await enforceRateLimit(request, "visits_get", 60, 60_000);
  if (limited) return limited;

  try {
    const visits = await listVisits();
    return NextResponse.json({ visits });
  } catch (err) {
    const referenceId = createErrorRef();
    logServerError("/visits GET", referenceId, err);
    logSecurityEvent({
      event: "server_error",
      ip: getClientIp(request),
      path: "/api/visits",
      status: 500,
      referenceId,
    });
    return NextResponse.json(
      { error: "Unable to load showroom visits.", referenceId },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
  const limited = await enforceRateLimit(request, "visits_post", 10, 60_000);
  if (limited) return limited;

  try {
    const body = await readJsonWithLimit<{
      visitorName?: unknown;
      phone?: unknown;
      showroom?: unknown;
      preferredDate?: unknown;
      notes?: unknown;
      companyWebsite?: unknown;
    }>(request, 32768);

    if (
      typeof body.companyWebsite === "string" &&
      body.companyWebsite.trim().length > 0
    ) {
      logSecurityEvent({
        event: "bot_honeypot_triggered",
        ip: getClientIp(request),
        path: "/api/visits",
        status: 400,
      });
      return NextResponse.json(
        { error: "Unable to schedule showroom visit." },
        { status: 400 },
      );
    }

    const visitorName = cleanText(body.visitorName, 100);
    const phone = cleanText(body.phone, 30);
    const showroom = body.showroom === "boisar" ? "boisar" : "turbhe";
    const preferredDate = cleanText(body.preferredDate, 20);
    const notes = cleanText(body.notes, 1000);

    if (!visitorName || visitorName.length < 2) {
      return NextResponse.json(
        { error: "Please enter your name (2–100 characters)." },
        { status: 400 },
      );
    }

    if (!isValidPhoneRequired(phone)) {
      return NextResponse.json(
        { error: "Please enter a valid phone or WhatsApp number (8–15 digits)." },
        { status: 400 },
      );
    }

    if (!isValidIsoDate(preferredDate)) {
      return NextResponse.json(
        { error: "Please select a valid preferred visit date (YYYY-MM-DD)." },
        { status: 400 },
      );
    }

    const visit = await createVisit({
      visitorName,
      phone,
      showroom,
      preferredDate,
      notes,
    });

    return NextResponse.json({ visit }, { status: 201 });
  } catch (err) {
    if (err instanceof PayloadTooLargeError) {
      return NextResponse.json(
        { error: "Request payload too large." },
        { status: 413 },
      );
    }
    const referenceId = createErrorRef();
    logServerError("/visits POST", referenceId, err);
    return NextResponse.json(
      { error: "Unable to schedule showroom visit.", referenceId },
      { status: 400 },
    );
  }
}
