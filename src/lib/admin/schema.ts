import "server-only";
import type { requireAdmin } from "./auth";

type Client = Awaited<ReturnType<typeof requireAdmin>>["supabase"];

/** True until supabase/003-committee-positions-photos.sql has been run. */
export async function committeeColumnsMissing(supabase: Client) {
  const { error } = await supabase.from("committee_members").select("position_title, photo_path").limit(1);
  return error?.code === "42703" || error?.code === "PGRST204";
}
