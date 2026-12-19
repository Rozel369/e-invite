"use server";

import { isAdminUser } from "@/lib/supabase/config";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export interface AdminSessionStatus {
  isAdmin: boolean;
  email: string | null;
}

/**
 * Server-side admin check for Client Components.
 * Keeps `ADMIN_EMAILS` strictly on the server while returning only a boolean and email.
 */
export async function getAdminSessionAction(): Promise<AdminSessionStatus> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return { isAdmin: false, email: null };
  }

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user || !isAdminUser(user)) {
    return { isAdmin: false, email: null };
  }

  return { isAdmin: true, email: user.email ?? null };
}

/**
 * Signs out the current user if they are not an authorized admin.
 */
export async function verifyAndKeepAdminSessionAction(): Promise<AdminSessionStatus> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return { isAdmin: false, email: null };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { isAdmin: false, email: null };
  }

  if (!isAdminUser(user)) {
    await supabase.auth.signOut();
    return { isAdmin: false, email: null };
  }

  return { isAdmin: true, email: user.email ?? null };
}
