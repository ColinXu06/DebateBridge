import { createClient as createSupabaseClient } from "@supabase/supabase-js";

// This client uses the SERVICE ROLE key, which bypasses Row Level Security.
// It must only ever be used inside server-side code (API routes / Server
// Actions), never imported into a "use client" component or sent to the
// browser. The service role key is read from an env var that is NOT prefixed
// with NEXT_PUBLIC_, so Next.js will not bundle it into client-side JS.
export function createAdminClient() {
  return createSupabaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );
}

// Simple shared-secret check for the one-admin use case (you, the site owner).
// This is intentionally not a full user-accounts system — proportionate to a
// single moderator. If you ever add other moderators, switch to Supabase Auth.
export function isValidAdminPassword(password: string | null): boolean {
  if (!password) return false;
  return password === process.env.ADMIN_PASSWORD;
}
