import BulkUpload from "@/components/admin/BulkUpload";
import PageHeader from "@/components/admin/PageHeader";
import { requireAdmin } from "@/lib/admin/auth";
import { sections } from "@/lib/admin/sections";

export default async function Bulk() {
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from("events").select("id, title").order("start_date", { ascending: false });
  return (
    <>
      <PageHeader title="Add several photos" back={{ href: "/admin/photos", label: "photos" }}
        intro="Choose the pictures, describe them, then upload." warnings={sections.photos.warnings} />
      <BulkUpload events={(data ?? []).map((e) => ({ id: e.id, label: e.title }))} />
    </>
  );
}
