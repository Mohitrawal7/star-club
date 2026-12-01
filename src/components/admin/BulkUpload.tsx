"use client";

import { Alert, Button, Input } from "antd";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { saveRecord } from "@/lib/admin/actions";
import { shrinkImage } from "./shrinkImage";
import { useUnsavedWarning } from "./useUnsavedWarning";

export default function BulkUpload({ events }: { events: { id: string; label: string }[] }) {
  const router = useRouter();
  const sending = useRef(false);
  const [busy, setBusy] = useState(false);
  const [chosen, setChosen] = useState(0);
  const [progress, setProgress] = useState("");
  const [summary, setSummary] = useState<{ text: string }>();
  const [log, setLog] = useState<{ ok: boolean; text: string }[]>([]);
  useUnsavedWarning(busy && progress !== "");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (sending.current) return;
    sending.current = true;
    const element = e.currentTarget;
    const form = new FormData(element, (e.nativeEvent as SubmitEvent).submitter);
    const files = form.getAll("files").filter((f): f is File => f instanceof File && f.size > 0);
    setBusy(true);
    setLog([]);
    setSummary(undefined);
    let failures = 0;
    for (const [i, file] of files.entries()) {
      setProgress(`Uploading photo ${i + 1} of ${files.length}. Please keep this page open.`);
      try {
        const one = new FormData();
        one.set("storage_path", await shrinkImage(file));
        one.set("alt_text", `${String(form.get("alt_text")).trim()} (${i + 1})`);
        one.set("event_id", String(form.get("event_id")));
        one.set("sort_order", String(i + 1));
        one.set("status", String(form.get("status")));
        const response = await saveRecord("photos", null, one);
        if (response.error) throw new Error(`${file.name}: ${response.error}`);
        setLog((l) => [...l, { ok: true, text: `${file.name}: uploaded` }]);
      } catch (error) {
        failures++;
        setLog((l) => [...l, { ok: false, text: error instanceof Error ? error.message : `${file.name}: upload failed` }]);
      }
    }
    const done = files.length - failures;
    if (!failures) {
      // Everything saved: go to the list. The buttons stay off while it opens.
      setProgress("");
      router.replace(`/admin/photos?added=${done}&as=${form.get("status") === "published" ? "published" : "draft"}`);
      return;
    }
    // Something failed: stay here and say which files.
    setSummary({ text: `${done} of ${files.length} uploaded. For a retry, choose only the files that failed, so you do not get copies.` });
    element.reset();
    setChosen(0);
    setProgress("");
    sending.current = false;
    setBusy(false);
  }

  return (
    <form onSubmit={submit} className="admin-form">
      <div className="admin-field"><label htmlFor="files">1. Choose the photos <em>(required)</em></label>
        <small id="files-help">JPEG, PNG or WebP, up to 5 MB each. You can select several at once.</small>
        <input id="files" type="file" name="files" multiple required accept="image/jpeg,image/png,image/webp" aria-describedby="files-help" onChange={(e) => setChosen(e.target.files?.length ?? 0)} />
        {chosen > 0 && <small>{chosen} {chosen === 1 ? "photo" : "photos"} selected.</small>}</div>
      <div className="admin-field"><label htmlFor="alt">2. Describe them <em>(required)</em></label>
        <small id="alt-help">One description for the whole set. A number is added to each. Example: <q>Teams at the futsal cup</q></small>
        <Input id="alt" name="alt_text" required maxLength={180} aria-describedby="alt-help" /></div>
      <div className="admin-field"><label htmlFor="ev">3. Which event are they from? <em>(optional)</em></label>
        <select id="ev" name="event_id"><option value="">Not from a particular event</option>{events.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}</select></div>
      <label className="admin-consent"><input type="checkbox" required /> <span>I have permission to publish these photos, including a parent or guardian’s consent for children.</span></label>
      <div className="actions">
        <Button type="primary" htmlType="submit" name="status" value="published" disabled={busy}>Upload and publish</Button>
        <Button htmlType="submit" name="status" value="draft" disabled={busy}>Upload as drafts</Button>
      </div>
      <div aria-live="polite" className="admin-form">
        {progress && <p>{progress}</p>}
        {summary && <Alert type="warning" showIcon title={summary.text} description={<Link href="/admin/photos">See your photos</Link>} />}
        {log.map((l, i) => <Alert key={i} type={l.ok ? "success" : "error"} title={l.text} />)}
      </div>
    </form>
  );
}
