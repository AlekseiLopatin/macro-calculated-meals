import { createClient, SupabaseClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

// Server-only client using the service_role key, which bypasses RLS entirely.
// NEVER import this from a "use client" component or expose it to the
// browser — it must only run in API routes / server components. Customer,
// address, order, and payment tables have no anon RLS policies at all, so
// this is the only client that can read or write them.
export const supabaseAdmin: SupabaseClient | null =
  supabaseUrl && serviceRoleKey
    ? createClient(supabaseUrl, serviceRoleKey, { auth: { persistSession: false } })
    : null;
