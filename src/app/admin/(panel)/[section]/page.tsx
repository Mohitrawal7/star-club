import { notFound, redirect } from "next/navigation";
import PageHeader from "@/components/admin/PageHeader";
import AdminList from "@/components/admin/AdminList";
import SavedNotice from "@/components/admin/SavedNotice";
import DatabaseUpdateNeeded from "@/components/admin/DatabaseUpdateNeeded";
import { committeeColumnsMissing } from "@/lib/admin/schema";
import { defaultMemberPhoto } from "@/components/memberPhotoPath";
import { savedMessage } from "@/lib/admin/messages";
import LinkButton from "@/components/LinkButton";
import { requireAdmin } from "@/lib/admin/auth";
import { sections } from "@/lib/admin/sections";
import { formatDate } from "@/lib/dates";
import { mediaUrl } from "@/lib/supabase/env";

export default async function List({ params, searchParams }: PageProps<"/admin/[section]">) {
  const { supabase } = await requireAdmin();
  const { section: key } = await params;
  if (!Object.hasOwn(sections, key)) notFound();
  if (key === "settings") redirect("/admin/settings/1");
  const section = sections[key];
  const { data, error } = await supabase.from(section.table).select("*").order(section.order.column, { ascending: section.order.ascending });
  if (key === "social" && (error?.code === "PGRST205" || error?.code === "42P01")) {
    return <PageHeader title={section.label} intro={<>One setup step is needed first: in Supabase, open the SQL Editor and run <code>supabase/002-social-posts.sql</code> once. Then reload this page.</>} />;
  }
  if (error) throw new Error(error.message);
  const query = await searchParams;
  const message = savedMessage(section, query.done);
  const bulk = key === "photos" && typeof query.added === "string" && /^\d{1,3}$/.test(query.added) ? Number(query.added) : 0;
  const needsUpdate = key === "committee" && await committeeColumnsMissing(supabase);
  return (
    <>
      <PageHeader title={section.label} warnings={section.warnings} tips={section.tips}
        intro={<>{section.intro} <a href={section.publicPath} target="_blank" rel="noopener noreferrer">See it on the website (new tab)</a></>}
        actions={<>
          <LinkButton href={`/admin/${key}/new`} type="primary">Add {section.singular}</LinkButton>
          {key === "photos" && <LinkButton href="/admin/photos/bulk">Add several photos</LinkButton>}
        </>} />
      {message && <SavedNotice key={String(query.done)} title={message.title}>
        {message.detail}{message.live && <> <a href={section.publicPath} target="_blank" rel="noopener noreferrer">Check the website (new tab)</a></>}
      </SavedNotice>}
      {bulk > 0 && <SavedNotice title={`${bulk} ${bulk === 1 ? "photo" : "photos"} uploaded successfully`}>
        {query.as === "published" ? "They are published." : "They are saved as drafts, so visitors cannot see them."}
      </SavedNotice>}
      {needsUpdate && <DatabaseUpdateNeeded />}
      {data.length ? (
        <AdminList label={section.label} rows={data.map((row) => {
          const date: string | undefined = row.start_date ?? row.published_at ?? row.posted_on;
          return {
            id: String(row.id),
            href: `/admin/${key}/${row.id}`,
            title: String(row[section.titleField]),
            detail: key === "committee" ? row.position_title || "Position not assigned" : date ? formatDate(date) : undefined,
            person: key === "committee",
            thumb: key === "committee" ? (row.photo_path ? mediaUrl(row.photo_path) : defaultMemberPhoto)
              : key === "photos" && row.storage_path ? mediaUrl(row.storage_path)
              : key === "social" && row.image_path ? mediaUrl(row.image_path) : undefined,
            status: section.hasStatus ? (row.status === "published" ? "published" as const : "draft" as const) : undefined,
          };
        })} />
      ) : (
        <div className="admin-panel">
          <p><strong>Nothing added yet.</strong> Press “Add {section.singular}” above to create the first one.</p>
          {key === "photos" && <p>Until you publish a photo here, the website shows the photos that came with it.</p>}
        </div>
      )}
    </>
  );
}
