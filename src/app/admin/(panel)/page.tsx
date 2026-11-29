import Link from "next/link";
import { requireAdmin } from "@/lib/admin/auth";
import { sections } from "@/lib/admin/sections";

const tasks = [
  { href: "/admin/events/new", title: "Add an event", text: "A match, tournament or activity." },
  { href: "/admin/notices/new", title: "Post a notice", text: "Make an announcement." },
  { href: "/admin/photos/bulk", title: "Upload photos", text: "Add several pictures at once." },
  { href: "/admin/social/new", title: "Share a social post", text: "Show a Facebook or other post." },
  { href: "/admin/settings/1", title: "Update contact details", text: "Email, phone, links and membership form." },
  { href: "/admin/sponsors/new", title: "Add a sponsor", text: "A business that supports an event." },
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
  const checklist = [
    ...(contacts ? [
      { done: Boolean(contacts.email || contacts.phone), text: "Add a public email or phone number", href: "/admin/settings/1" },
      { done: Boolean(contacts.facebook_url || contacts.instagram_url || contacts.tiktok_url || contacts.youtube_url), text: "Add a social page link", href: "/admin/settings/1" },
      { done: Boolean(contacts.membership_form_url), text: "Add the membership form link, when you are ready to accept applications", href: "/admin/settings/1" },
    ] : []),
    ...(live("photos") === undefined ? [] : [{ done: live("photos")! > 0, text: "Publish your own approved photos", href: "/admin/photos" }]),
    ...(live("committee") === undefined ? [] : [{ done: live("committee")! > 0, text: "Add working committee names, with each person’s agreement", href: "/admin/committee" }]),
  ];
  const todo = checklist.filter((c) => !c.done);

  return (
    <>
      <h1>What would you like to do?</h1>
      <ul className="admin-tasks">
        {tasks.map((t) => <li key={t.href}><Link href={t.href}><strong>{t.title}</strong><span>{t.text}</span></Link></li>)}
      </ul>

      <section className="admin-panel" aria-labelledby="how">
        <h2 id="how">How changes reach the website</h2>
        <ol>
          <li><strong>Fill in the form.</strong> Boxes marked “required” cannot be empty.</li>
          <li><strong>Save draft</strong> keeps your work hidden from the website, so you can finish it later.</li>
          <li><strong>Publish</strong> shows it on the website. No developer is needed.</li>
        </ol>
        <p>Contacts and settings have no draft: saving them changes the website. A photo’s direct file link can be opened by anyone who has it, even while the photo is a draft.</p>
        <p><Link href="/admin/help">Read the step-by-step guide</Link></p>
      </section>

      {todo.length > 0 && (
        <section className="admin-panel" aria-labelledby="todo">
          <h2 id="todo">Still to add ({todo.length})</h2>
          <ul>{todo.map((c) => <li key={c.text}><Link href={c.href}>{c.text}</Link></li>)}</ul>
        </section>
      )}

      <h2>Your content</h2>
      <ul className="admin-list">
        {content.map((c) => (
          <li key={c.key}>
            <span className="admin-list-text">
              <Link href={`/admin/${c.key}`}>{c.label}</Link>
              <small>{c.live === undefined ? "Open this section to check it" : `${c.live} published, ${c.drafts} ${c.drafts === 1 ? "draft" : "drafts"}`}</small>
            </span>
          </li>
        ))}
      </ul>
    </>
  );
}
