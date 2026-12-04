import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { createQuote, listQuotes } from "@/lib/quotes-store";
import { enforceRateLimit } from "@/lib/rate-limit";
import {
  createErrorRef,
  getClientIp,
  logSecurityEvent,
  logServerError,
} from "@/lib/security-log";
import {
  cleanText,
  isValidPhoneOptional,
  PayloadTooLargeError,
  readJsonWithLimit,
} from "@/lib/validation";
import type { QuoteItemInput, QuoteSubmission } from "@/types/catalog";

const ALLOWED_PROJECT_TYPES = new Set<QuoteSubmission["projectType"]>([
  "Retail",
  "Wholesale / B2B",
  "Architect / Interior Designer",
]);

export async function GET(request: NextRequest) {
  const authError = requireAdmin(request);
  if (authError) return authError;

  const limited = await enforceRateLimit(request, "quotes_get", 60, 60_000);
  if (limited) return limited;

  try {
    const quotes = await listQuotes();
    return NextResponse.json({ quotes });
  } catch (err) {
    const referenceId = createErrorRef();
    logServerError("/quotes GET", referenceId, err);
    logSecurityEvent({
      event: "server_error",
      ip: getClientIp(request),
      path: "/api/quotes",
      status: 500,
      referenceId,
    });
    return NextResponse.json(
      { error: "Unable to load quotes.", referenceId },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
  const limited = await enforceRateLimit(request, "quotes_post", 10, 60_000);
  if (limited) return limited;

  try {
    const body = await readJsonWithLimit<{
      customerName?: unknown;
      phone?: unknown;
      projectType?: unknown;
      notes?: unknown;
      items?: unknown;
      companyWebsite?: unknown;
    }>(request, 65536);

    if (
      typeof body.companyWebsite === "string" &&
      body.companyWebsite.trim().length > 0
    ) {
      logSecurityEvent({
        event: "bot_honeypot_triggered",
        ip: getClientIp(request),
        path: "/api/quotes",
        status: 400,
      });
      return NextResponse.json(
        { error: "Unable to process quote request." },
        { status: 400 },
      );
    }

    const customerName = cleanText(body.customerName, 100);
    const phone = cleanText(body.phone, 30);
    const projectType =
      typeof body.projectType === "string" &&
      ALLOWED_PROJECT_TYPES.has(
        body.projectType as QuoteSubmission["projectType"],
      )
        ? (body.projectType as QuoteSubmission["projectType"])
        : "Retail";
    const notes = cleanText(body.notes, 1000);

    if (!customerName || customerName.length < 2) {
      return NextResponse.json(
        { error: "Please enter your name (2–100 characters)." },
        { status: 400 },
      );
    }

    if (!isValidPhoneOptional(phone)) {
      return NextResponse.json(
        { error: "Please enter a valid phone number (8–15 digits)." },
        { status: 400 },
      );
    }

    const rawItems = Array.isArray(body.items) ? body.items : [];
    if (rawItems.length > 50) {
      return NextResponse.json(
        { error: "A quote request can contain at most 50 items." },
        { status: 400 },
      );
    }

    const items: QuoteItemInput[] = rawItems
      .filter(
        (item): item is { name: string; quantity?: number; productId?: string } =>
          Boolean(item) &&
          typeof item === "object" &&
          typeof (item as { name?: unknown }).name === "string" &&
          (item as { name: string }).name.trim().length > 0,
      )
      .map((item) => ({
        productId:
          typeof item.productId === "string"
            ? item.productId.trim().slice(0, 80)
            : undefined,
        name: item.name.trim().slice(0, 160),
        quantity:
          typeof item.quantity === "number" &&
          Number.isFinite(item.quantity) &&
          item.quantity > 0
            ? Math.min(10000, Math.floor(item.quantity))
            : 1,
      }));

    const created = await createQuote({
      customerName,
      phone,
      projectType,
      notes,
      items,
    });

    return NextResponse.json({ quote: created }, { status: 201 });
  } catch (err) {
    if (err instanceof PayloadTooLargeError) {
      return NextResponse.json(
        { error: "Request payload too large." },
        { status: 413 },
      );
    }
    const referenceId = createErrorRef();
    logServerError("/quotes POST", referenceId, err);
    return NextResponse.json(
      { error: "Unable to process quote request.", referenceId },
      { status: 400 },
    );
  }
}
