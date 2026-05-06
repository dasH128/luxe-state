import { createClient } from "@supabase/supabase-js";

/**
 * Server-only Supabase client.
 * Uses the publishable key for public, read-only data access.
 * Never import this in Client Components — it would expose the key
 * but since we use NEXT_PUBLIC_ it is safe for read-only public tables.
 */
export function createServerSupabaseClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !key) {
    throw new Error(
      "Missing Supabase environment variables: " +
        "NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY must be set."
    );
  }

  return createClient(url, key, {
    auth: {
      // No auth needed for public property listings
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}
