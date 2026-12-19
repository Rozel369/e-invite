export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
export const MEDIA_BUCKET = "e-invite-media";

export function isSupabaseConfigured(): boolean {
  return Boolean(
    SUPABASE_URL &&
      SUPABASE_ANON_KEY &&
      SUPABASE_URL.startsWith("http") &&
      !SUPABASE_URL.includes("your-project-ref")
  );
}

/**
 * Server-only admin allowlist check.
 * Fails closed: if ADMIN_EMAILS is unset or empty, no email is granted admin rights.
 * Never prefix ADMIN_EMAILS with NEXT_PUBLIC_ so the allowlist stays out of client bundles.
 */
export function isAdminEmail(email?: string | null): boolean {
  if (!email) return false;
  if (typeof window !== "undefined") return false;
  const raw = process.env.ADMIN_EMAILS?.trim();
  if (!raw) return false;
  const allowed = raw
    .split(",")
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);
  if (allowed.length === 0) return false;
  return allowed.includes(email.trim().toLowerCase());
}

/**
 * Checks whether a Supabase user object carries admin privileges via either:
 * 1. `app_metadata.role === 'admin'` (matches Postgres RLS policies), or
 * 2. Server-only `ADMIN_EMAILS` allowlist (fails closed when unset).
 */
export function isAdminUser(
  user?: {
    email?: string | null;
    app_metadata?: Record<string, unknown> | null;
  } | null
): boolean {
  if (!user) return false;
  if (user.app_metadata?.role === "admin") return true;
  return isAdminEmail(user.email);
}
