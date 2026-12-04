import type { NextRequest } from "next/server";

/**
 * Server-side input validation, body-size enforcement, and sanitization helpers.
 */

export class PayloadTooLargeError extends Error {
  constructor(maxBytes: number) {
    super(`Request body exceeds ${maxBytes} bytes`);
    this.name = "PayloadTooLargeError";
  }
}

export async function readJsonWithLimit<T>(
  request: NextRequest,
  maxBytes: number,
): Promise<T> {
  const contentLength = Number(request.headers.get("content-length") ?? "0");
  if (Number.isFinite(contentLength) && contentLength > maxBytes) {
    throw new PayloadTooLargeError(maxBytes);
  }

  const rawText = await request.text();
  if (Buffer.byteLength(rawText, "utf8") > maxBytes) {
    throw new PayloadTooLargeError(maxBytes);
  }

  return JSON.parse(rawText) as T;
}

export function sanitizeSearchQuery(raw: string): string {
  return raw
    .trim()
    .slice(0, 80)
    // Strip PostgREST filter-syntax characters and SQL LIKE wildcards
    .replace(/[(),.*%\\_'"`;]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function isSafeImageUrl(raw: string): boolean {
  const val = raw.trim();
  if (!val) return true;
  if (val.startsWith("/images/") && !val.includes("..")) return true;
  try {
    const parsed = new URL(val);
    return parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function cleanText(raw: unknown, maxLen: number): string {
  if (typeof raw !== "string") return "";
  return raw.trim().slice(0, maxLen);
}

export function isValidIsoDate(raw: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(raw)) return false;
  const parsed = new Date(`${raw}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime());
}

export function isValidPhoneOptional(raw: string): boolean {
  if (!raw) return true;
  const digits = raw.replace(/\D/g, "");
  return digits.length >= 8 && digits.length <= 15 && raw.length <= 30;
}

export function isValidPhoneRequired(raw: string): boolean {
  const digits = raw.replace(/\D/g, "");
  return digits.length >= 8 && digits.length <= 15 && raw.length <= 30;
}
