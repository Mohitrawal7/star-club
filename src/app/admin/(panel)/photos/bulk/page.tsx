import Link from "next/link";
import BulkUpload from "@/components/admin/BulkUpload";
import { requireAdmin } from "@/lib/admin/auth";

export default async function Bulk() {
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from("events").select("id, title").order("start_date", { ascending: false });
  return (
    <>
      <p><Link href="/admin/photos">← Back to photos</Link></p>
      <h1>Add several photos</h1>
      <p>Your first published photo replaces all the photos that came with the website, so include the ones you want to keep.</p>
      <BulkUpload events={(data ?? []).map((e) => ({ id: e.id, label: e.title }))} />
    </>
  );
}
