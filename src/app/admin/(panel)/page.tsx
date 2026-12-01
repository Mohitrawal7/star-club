import Link from "next/link";
import PageHeader from "@/components/admin/PageHeader";
import { requireAdmin } from "@/lib/admin/auth";
import { sections } from "@/lib/admin/sections";

const tasks = [
  { href: "/admin/events/new", title: "Add event", text: "A match, tournament or activity." },
  { href: "/admin/notices/new", title: "Add notice", text: "Make an announcement." },
  { href: "/admin/photos/bulk", title: "Add several photos", text: "Upload pictures together." },
  { href: "/admin/social/new", title: "Add social post", text: "Show a Facebook or other post." },
];

export default async function Dashboard() {
  const { supabase } = await requireAdmin();
  const listed = Object.entries(sections).filter(([key]) => key !== "settings");
  const [settings, ...results] = await Promise.all([
    supabase.from("site_settings").select("*").eq("id", 1).maybeSingle(),
    ...listed.map(([, s]) => supabase.from(s.table).select("status")),
  ]);
  const content = listed.map(([key, s], i) => {
    // A failed count (for example, a table that has not been added yet) is shown as unknown, not as zero.
    const rows = results[i].error ? null : ((results[i].data ?? []) as { status: string }[]);
    const live = rows?.filter((r) => r.status === "published").length;
    return { key, label: s.label, live, drafts: rows ? rows.length - live! : undefined };
  });
  const contacts = settings.data as Record<string, string | null> | null;
  const live = (key: string) => content.find((c) => c.key === key)?.live;
  // One line for each place to go, so the same link never appears twice.
  const missingContacts = contacts ? [
    !(contacts.email || contacts.phone) && "a public email or phone number",
    !(contacts.facebook_url || contacts.instagram_url || contacts.tiktok_url || contacts.youtube_url) && "a social page link",
    !contacts.membership_form_url && "the membership form link (when ready for applications)",
  ].filter(Boolean) : [];
  const todo = [
    ...(missingContacts.length ? [{ text: "Contacts and settings", detail: `Add ${missingContacts.join(", ")}.`, href: "/admin/settings/1" }] : []),
    ...(live("photos") === 0 ? [{ text: "Photos", detail: "Publish your own approved photos.", href: "/admin/photos" }] : []),
    ...(live("committee") === 0 ? [{ text: "Working committee", detail: "Add names, with each person’s agreement.", href: "/admin/committee" }] : []),
  ];

  return (
    <>
      <PageHeader title="Home" intro={<>What would you like to do? New here? Read the <Link href="/admin/help">Help guide</Link>.</>} />
      <ul className="admin-tasks">
        {tasks.map((t) => <li key={t.href}><Link href={t.href}><strong>{t.title}</strong><span>{t.text}</span></Link></li>)}
      </ul>
      <p className="admin-note"><strong>Save draft</strong> keeps work off the website. <strong>Publish</strong> shows it to everyone. Contacts and settings have no draft. A photo’s direct file link works even while it is a draft.</p>

      {todo.length > 0 && (
        <section className="admin-panel" aria-labelledby="todo">
          <h2 id="todo">Still to add</h2>
          <ul>{todo.map((c) => <li key={c.href}><Link href={c.href}>{c.text}</Link>: {c.detail}</li>)}</ul>
        </section>
      )}

      <h2>Your content</h2>
      <dl className="admin-counts">
        {content.map((c) => (
          <div key={c.key}>
            <dt>{c.label}</dt>
            <dd>{c.live === undefined ? "Could not check" : `${c.live} published, ${c.drafts} ${c.drafts === 1 ? "draft" : "drafts"}`}</dd>
          </div>
        ))}
      </dl>
    </>
  );
}
