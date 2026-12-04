let validatedInProd = false;

function isValidHttpsUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw);
    return parsed.protocol === "https:";
  } catch {
    return false;
  }
}

function isValidHttpsOrigin(raw: string): boolean {
  if (!raw || raw.includes("*")) return false;
  try {
    const parsed = new URL(raw);
    return parsed.protocol === "https:" && parsed.origin === raw;
  } catch {
    return false;
  }
}

/**
 * Validates required server environment variables.
 * In production, fails fast if any secret or guardrail variable is missing, weak, or malformed.
 */
export function validateServerEnv(): void {
  if (typeof window !== "undefined") {
    throw new Error("validateServerEnv must only run on the server");
  }
  if (validatedInProd && process.env.NODE_ENV === "production") {
    return;
  }

  const isProd = process.env.NODE_ENV === "production";
  const errors: string[] = [];

  const supabaseUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").trim();
  if (!supabaseUrl || !isValidHttpsUrl(supabaseUrl)) {
    errors.push("NEXT_PUBLIC_SUPABASE_URL must be a valid https:// URL.");
  }

  const anonKey = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "").trim();
  if (!anonKey || anonKey.length < 20) {
    errors.push("NEXT_PUBLIC_SUPABASE_ANON_KEY must be a non-empty key.");
  }

  const serviceKey = (process.env.SUPABASE_SERVICE_ROLE_KEY ?? "").trim();
  if (!serviceKey || serviceKey.length < 20) {
    errors.push("SUPABASE_SERVICE_ROLE_KEY must be a non-empty server secret.");
  }

  const adminKey = (process.env.ADMIN_ACCESS_KEY ?? "").trim();
  if (!adminKey || adminKey.length < 32) {
    errors.push(
      "ADMIN_ACCESS_KEY must be at least 32 characters (generate via: node -e \"console.log(require('crypto').randomBytes(24).toString('hex'))\").",
    );
  }

  const sessionSecret = (process.env.ADMIN_SESSION_SECRET ?? "").trim();
  if (!/^[0-9a-f]{64}$/i.test(sessionSecret)) {
    errors.push(
      "ADMIN_SESSION_SECRET must be a 64-character hex string (generate via: node -e \"console.log(require('crypto').randomBytes(32).toString('hex'))\").",
    );
  }

  const allowedOriginsRaw = (process.env.ALLOWED_ORIGINS ?? "").trim();
  if (isProd) {
    const origins = allowedOriginsRaw
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    if (origins.length === 0 || !origins.every(isValidHttpsOrigin)) {
      errors.push(
        "ALLOWED_ORIGINS must contain one or more valid https:// origins (no wildcards) in production.",
      );
    }
  } else if (allowedOriginsRaw) {
    const origins = allowedOriginsRaw
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    if (origins.some((o) => o.includes("*"))) {
      errors.push("ALLOWED_ORIGINS must never contain wildcards (*).");
    }
  }

  if (errors.length > 0) {
    const summary = `[ENV_VALIDATION_FAILED] ${errors.join(" | ")}`;
    if (isProd) {
      throw new Error(summary);
    }
    console.warn(summary);
  }

  if (isProd) {
    validatedInProd = true;
  }
}
