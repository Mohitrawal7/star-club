import "server-only";
import { isAuthRetryableFetchError } from "@supabase/supabase-js";
import { redirect } from "next/navigation";
import { cache } from "react";
import { serverClient } from "@/lib/supabase/server";
import { supabaseConfigured } from "@/lib/supabase/env";

type Client = Awaited<ReturnType<typeof serverClient>>;

/** Confirms a signed-in person is on the admin list. */
async function onAdminList(supabase: Client, userId: string, email?: string) {
  const { data, error } = await supabase.from("admins").select("display_name").eq("user_id", userId).maybeSingle();
  // A failed lookup is a connection problem. Treating it as "signed out" would send an admin to the sign-in page.
  if (error) throw new Error("Could not check admin access.");
  return data ? { supabase, name: (data.display_name as string | null) ?? email ?? "Admin" } : null;
}

/** For anything that changes data: asks the Auth server whether this sign-in is still valid. */
export async function getAdmin() {
  if (!supabaseConfigured) return null;
  const supabase = await serverClient();
  const { data: { user }, error } = await supabase.auth.getUser();
  if (isAuthRetryableFetchError(error)) throw new Error("Could not reach the sign-in service.");
  return user ? onAdminList(supabase, user.id, user.email) : null;
}

/**
 * For showing admin pages: verifies the signature and expiry of the sign-in token.
 * With Supabase's asymmetric signing keys this needs no network request; otherwise Supabase
 * asks the Auth server. cache() runs it once when a layout and page render together.
 * Database rules (Row Level Security) still apply to every query.
 */
export const requireAdmin = cache(async () => {
  if (!supabaseConfigured) redirect("/admin/login");
  const supabase = await serverClient();
  const { data, error } = await supabase.auth.getClaims();
  if (isAuthRetryableFetchError(error)) throw new Error("Could not reach the sign-in service.");
  const admin = data ? await onAdminList(supabase, data.claims.sub, data.claims.email) : null;
  return admin ?? redirect("/admin/login");
});
