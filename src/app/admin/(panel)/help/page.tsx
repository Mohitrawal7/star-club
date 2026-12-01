import Link from "next/link";
import PageHeader from "@/components/admin/PageHeader";
import { requireAdmin } from "@/lib/admin/auth";

const guides: { title: string; steps: React.ReactNode[] }[] = [
  { title: "Add event", steps: [
    <>Open <Link href="/admin/events/new">Add event</Link>.</>,
    "Fill in the name, type, summary, dates, venue and organizer. Use only confirmed details.",
    "Press Save draft. Then use “Preview last saved version” to check the wording.",
    "When it is correct, go back to editing and press Publish.",
    "Add pictures under Photos and choose this event.",
  ] },
  { title: "Add results after an event", steps: [
    <>Open <Link href="/admin/events">Events</Link> and choose the event.</>,
    <>In “Results and awards”, write one result on each line, such as <q>Winner: team name</q>.</>,
    "Add a short report in “Longer description or report”.",
    "Press “Save and keep published”.",
  ] },
  { title: "Add notice", steps: [
    <>Open <Link href="/admin/notices/new">Add notice</Link>.</>,
    "Write a clear title and the notice text. Leave an empty line between paragraphs.",
    "Check names, dates and times, then press Publish.",
  ] },
  { title: "Add photos", steps: [
    "Get permission first. For children, get a parent or guardian’s consent.",
    "Your first published photo replaces all the photos that came with the website, so prepare the ones you want to keep.",
    <>Use <Link href="/admin/photos/bulk">Add several photos</Link>, or <Link href="/admin/photos/new">Add photo</Link> for one.</>,
    "Describe what is visible, choose the event, tick the permission box, then upload or save.",
    "To choose the home page banner, open a photo from the newest event and give it the lowest position number, for example -1.",
  ] },
  { title: "Add social post", steps: [
    "Open the post on Facebook or the other platform and copy its link. Check that the post is public.",
    <>Open <Link href="/admin/social/new">Add social post</Link>.</>,
    "Choose the platform, paste the link, copy the caption and choose the date. A picture is optional.",
    "Press Publish. The home page shows the six newest posts.",
  ] },
  { title: "Add sponsor to an event", steps: [
    <>Open <Link href="/admin/sponsors/new">Add sponsor</Link>, enter the name and press Publish.</>,
    <>Open the event under <Link href="/admin/events">Events</Link>, tick the sponsor and save it as published.</>,
  ] },
  { title: "Edit contacts or open membership applications", steps: [
    <>Open <Link href="/admin/settings/1">Contacts and settings</Link>.</>,
    "Enter only contact details and links the club has approved for the public.",
    "Adding the membership form link shows the application button. Remove the link to close applications.",
    "Press Save changes.",
  ] },
  { title: "Add committee member", steps: [
    "Ask the person to agree to their name being shown.",
    <>Open <Link href="/admin/committee/new">Add committee member</Link>, enter the full name and choose the position (use “Another position…” to type a different one). Adding a photo is optional. Press Publish.</>,
    <>To change a position or photo, open the person under <Link href="/admin/committee">Working committee</Link>. To go back to the silhouette, tick “Remove the current picture when I save”.</>,
    "After saving, you return to the list with a message.",
  ] },
];

const problems = [
  { q: "I do not see my change on the website.", a: "Check that it says Published, not Draft. Then refresh the website page. A photo or sponsor linked to a draft event stays hidden until the event is published." },
  { q: "My photo will not upload.", a: "Use a JPEG, PNG or WebP file of 5 MB or less. Phone formats such as HEIC need to be converted to JPEG first. Check your internet connection and try again." },
  { q: "I published something by mistake.", a: "Open it and press “Unpublish and save as draft”. It leaves the website without being deleted. People may already have seen or copied it." },
  { q: "Someone asks to have their photo or name removed.", a: "For a committee member, unpublish or delete them; you can also remove only their photo. Unpublishing does not disable a photo’s direct file link, but removing the photo or deleting the member deletes the file. For a photo, delete it: unpublishing hides it from the website, but its direct file link still works. Even after deleting, saved copies may remain for a while or be held by other people. Photos that came with the website cannot be removed here; ask the person who maintains the website." },
  { q: "It says my session has ended.", a: "Keep this tab open. Sign in again in a new tab, then come back and press the button again." },
  { q: "I forgot my password.", a: "There is no reset email. Ask the person who set up the website to create your account again." },
];

export default async function Help() {
  await requireAdmin();
  return (
    <>
      <PageHeader title="Help guide" intro="Open a question to see the steps." />
      <h2>Everyday tasks</h2>
      {guides.map((g) => (
        <details key={g.title} className="admin-guide">
          <summary>{g.title}</summary>
          <ol>{g.steps.map((s, i) => <li key={i}>{s}</li>)}</ol>
        </details>
      ))}
      <h2>If something goes wrong</h2>
      {problems.map((p) => (
        <details key={p.q} className="admin-guide"><summary>{p.q}</summary><p>{p.a}</p></details>
      ))}
      <section className="admin-panel" aria-labelledby="safety">
        <h2 id="safety">Keep the website safe</h2>
        <ul>
          <li>Never share your password. Each admin uses their own account.</li>
          <li>On a shared computer or phone, press Sign out when you finish.</li>
          <li>Never publish citizenship documents or other private information.</li>
        </ul>
      </section>
    </>
  );
}
