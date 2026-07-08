import { createClient } from "@supabase/supabase-js";

/**
 * Server-only Supabase client using the service_role key. Never import this from
 * client components — it bypasses RLS entirely, which is intentional: every table
 * has RLS enabled with zero policies, so this key is the only way in.
 */
export function createServiceClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceRoleKey) {
    throw new Error("Supabase env vars are not configured (NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY)");
  }

  return createClient(url, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
