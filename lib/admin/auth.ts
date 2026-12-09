import { createClient } from "@/lib/supabase/server";

/**
 * Throws unless the current user is signed in with profiles.role =
 * 'admin'. Returns the user-scoped Supabase client, so RLS still applies
 * on top of this check.
 */
export async function requireAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("not_authenticated");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  if (profile?.role !== "admin") throw new Error("not_admin");
  return supabase;
}
