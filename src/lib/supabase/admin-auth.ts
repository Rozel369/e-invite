import type { User } from "@supabase/supabase-js";
import type { SupabaseClient } from "@supabase/supabase-js";
import { isAdminUser, isSupabaseConfigured } from "./config";
import { createServerSupabaseClient } from "./server";

export type AdminAuthResult =
  | { ok: true; supabase: SupabaseClient; user: User }
  | { ok: false; status: 401 | 403 | 503; error: string };

/**
 * Strict server-side admin gate for Route Handlers and Server Actions.
 * Uses the existing `isAdminUser` check (`app_metadata.role === 'admin'` or
 * server-only `ADMIN_EMAILS`). RLS on Postgres/Storage independently enforces
 * `app_metadata.role === 'admin'`.
 */
export async function requireAdminServer(): Promise<AdminAuthResult> {
  if (!isSupabaseConfigured()) {
    return {
      ok: false,
      status: 503,
      error: "Supabase is not configured on the server.",
    };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return {
      ok: false,
      status: 503,
      error: "Unable to initialize Supabase server client.",
    };
  }

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return {
      ok: false,
      status: 401,
      error: "Authentication required. Please sign in as an admin.",
    };
  }

  if (!isAdminUser(user)) {
    return {
      ok: false,
      status: 403,
      error: "Forbidden: admin privileges are required.",
    };
  }

  return { ok: true, supabase, user };
}
