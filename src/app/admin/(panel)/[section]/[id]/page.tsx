import { notFound } from "next/navigation";
import PageHeader from "@/components/admin/PageHeader";
import RecordForm from "@/components/admin/RecordForm";
import DatabaseUpdateNeeded from "@/components/admin/DatabaseUpdateNeeded";
import { committeeColumnsMissing } from "@/lib/admin/schema";
import { requireAdmin } from "@/lib/admin/auth";
import { sections } from "@/lib/admin/sections";
import { isUuid } from "@/lib/admin/validate";
import { todayInNepal } from "@/lib/dates";
import { mediaUrl } from "@/lib/supabase/env";

export default async function Edit({ params, searchParams }: PageProps<"/admin/[section]/[id]">) {
  const { supabase } = await requireAdmin();
  const { section: key, id } = await params;
  if (!Object.hasOwn(sections, key)) notFound();
  const section = sections[key];
  const isNew = id === "new" && key !== "settings";
  if (!isNew && !(key === "settings" ? id === "1" : isUuid(id))) notFound();

  let record: Record<string, unknown> =
    key === "notices" ? { published_at: todayInNepal() } : key === "social" ? { posted_on: todayInNepal() } : {};
  // Ask for everything at once instead of one after another.
  const [saved, events, sponsors, links] = await Promise.all([
    isNew ? null : supabase.from(section.table).select("*").eq("id", id).maybeSingle(),
    supabase.from("events").select("id, title").order("start_date", { ascending: false }),
    supabase.from("sponsors").select("id, name, status").order("name"),
    key === "events" && !isNew ? supabase.from("event_sponsors").select("sponsor_id").eq("event_id", id) : null,
  ]);
  if (saved) {
    if (saved.error) throw new Error(saved.error.message);
    if (!saved.data) notFound();
    record = saved.data;
  }
  // Showing an empty list here could remove sponsors or the event link on the next save.
  const failed = events.error ?? sponsors.error ?? links?.error;
  if (failed) throw new Error(failed.message);
  const needsUpdate = key === "committee" && await committeeColumnsMissing(supabase);
  const image = section.fields.find((f) => f.type === "image");
  const path = image ? (record[image.name] as string | undefined) : undefined;

  return (
    <>
      <PageHeader
        title={key === "settings" ? section.label : `${isNew ? "Add" : "Edit"} ${section.singular}`}
        back={key === "settings" ? undefined : { href: `/admin/${key}`, label: section.label.toLowerCase() }}
        intro={<>{section.intro} <a href={section.publicPath} target="_blank" rel="noopener noreferrer">See it on the website (new tab)</a></>}
        warnings={section.warnings} tips={section.tips} />
      {needsUpdate && <DatabaseUpdateNeeded />}
      <RecordForm
        key={id}
        sectionKey={key} section={section} id={isNew ? null : id} record={record}
        events={(events.data ?? []).map((e) => ({ id: e.id, label: e.title }))}
        sponsors={(sponsors.data ?? []).map((s) => ({ id: s.id, label: s.status === "draft" ? `${s.name} (draft)` : s.name }))}
        chosenSponsors={(links?.data ?? []).map((l) => l.sponsor_id)}
        imageUrl={path ? mediaUrl(path) : undefined}
        sponsorProblem={(await searchParams).problem === "sponsors"}
      />
    </>
  );
}
