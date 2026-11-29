"use client";

import { Alert, Button, Input, Popconfirm } from "antd";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { deleteRecord, saveRecord, type Result } from "@/lib/admin/actions";
import type { Field, Section } from "@/lib/admin/sections";
import { shrinkImage } from "./shrinkImage";
import { useUnsavedWarning } from "./useUnsavedWarning";

type Choice = { id: string; label: string };
type Props = {
  sectionKey: string;
  section: Section;
  id: string | null;
  record: Record<string, unknown>;
  events: Choice[];
  sponsors: Choice[];
  chosenSponsors: string[];
  imageUrl?: string;
  saved?: boolean;
};

const deleteWarnings: Record<string, string> = {
  events: "The event page is removed, and photos linked to it are hidden as drafts. This cannot be undone.",
  sponsors: "The sponsor is removed from every event. This cannot be undone.",
};

export default function RecordForm({ sectionKey, section, id, record, events, sponsors, chosenSponsors, imageUrl, saved }: Props) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [preview, setPreview] = useState<{ field: string; url: string }>();
  const [result, setResult] = useState<Result>(saved ? { ok: record.status === "draft" ? "Saved as a draft." : record.status ? "Published." : "Saved." } : {});
  const message = useRef<HTMLDivElement>(null);
  useUnsavedWarning(dirty && !busy);

  // Bring the success or error message into view, especially on phones.
  useEffect(() => {
    if (result.error || result.ok) message.current?.scrollIntoView({ block: "center", behavior: "smooth" });
  }, [result]);
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview.url); }, [preview]);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const element = e.currentTarget;
    const form = new FormData(element, (e.nativeEvent as SubmitEvent).submitter);
    setBusy(true);
    setResult({});
    try {
      for (const field of section.fields.filter((f) => f.type === "image")) {
        const file = form.get(field.name);
        if (file instanceof File && file.size > 0) form.set(field.name, await shrinkImage(file));
        else form.delete(field.name);
      }
      const response = await saveRecord(sectionKey, id, form);
      if (!response.error) setDirty(false);
      if (response.id && !response.error && !id) router.replace(`/admin/${sectionKey}/${response.id}?saved=1`);
      else {
        setResult(response);
        if (response.id && !id) router.replace(`/admin/${sectionKey}/${response.id}`);
        // Never refresh after a failure: if sign-in has ended, refreshing would lose what was typed.
        else if (!response.error) {
          // The chosen file is now saved, so do not upload it again next time.
          element.querySelectorAll<HTMLInputElement>('input[type="file"]').forEach((input) => { input.value = ""; });
          setPreview(undefined);
          router.refresh();
        }
      }
    } catch (error) {
      setResult({ error: error instanceof Error ? error.message : "Something went wrong. Check your internet connection and try again." });
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    setBusy(true);
    const response = await deleteRecord(sectionKey, id!);
    if (response.error) { setResult(response); setBusy(false); }
    else { setDirty(false); router.replace(`/admin/${sectionKey}`); }
  }

  const value = (name: string) => String(record[name] ?? "");

  function control(field: Field) {
    const common = { name: field.name, id: field.name, required: field.required, "aria-describedby": field.help || field.example ? `${field.name}-help` : undefined };
    switch (field.type) {
      case "textarea":
        return <Input.TextArea {...common} defaultValue={value(field.name)} maxLength={field.max} showCount autoSize={{ minRows: 3, maxRows: 16 }} />;
      case "select":
        return (
          <select {...common} defaultValue={value(field.name) || field.options?.[0]}>
            {field.options?.map((o) => <option key={o}>{o}</option>)}
          </select>
        );
      case "event":
        return (
          <select {...common} defaultValue={value(field.name)}>
            <option value="">Not from a particular event</option>
            {events.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
          </select>
        );
      case "sponsors":
        return sponsors.length ? (
          <div className="admin-checks">
            {sponsors.map((o) => (
              <label key={o.id}><input type="checkbox" name="sponsors" value={o.id} defaultChecked={chosenSponsors.includes(o.id)} /> {o.label}</label>
            ))}
          </div>
        ) : <p>No sponsors yet. <Link href="/admin/sponsors/new">Add a sponsor</Link>, then come back to this event.</p>;
      case "image": {
        const shown = preview?.field === field.name ? preview.url : imageUrl;
        return (
          <>
            {shown && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={shown} alt={preview ? "The picture you chose" : "The current picture"} className="admin-thumb" />
            )}
            <input type="file" {...common} accept="image/jpeg,image/png,image/webp" required={field.required && !imageUrl}
              onChange={(e) => {
                const file = e.target.files?.[0];
                setPreview(file ? { field: field.name, url: URL.createObjectURL(file) } : undefined);
              }} />
            {imageUrl && <small>Choose a file only if you want to replace the current picture.</small>}
          </>
        );
      }
      default:
        return (
          <Input {...common} defaultValue={value(field.name) || (field.type === "number" ? "0" : "")} maxLength={field.max}
            inputMode={field.type === "phone" ? "tel" : undefined}
            type={field.type === "date" || field.type === "number" || field.type === "email" || field.type === "url" ? field.type : "text"} />
        );
    }
  }

  const row = (field: Field) => (
    <div key={field.name} className="admin-field">
      {field.type === "sponsors"
        ? <span>{field.label}</span>
        : <label htmlFor={field.name}>{field.label} <em>{field.required ? "(required)" : "(optional)"}</em></label>}
      {(field.help || field.example) && (
        <small id={`${field.name}-help`}>{field.help}{field.example && <> Example: <q>{field.example}</q></>}</small>
      )}
      {control(field)}
    </div>
  );

  const published = record.status === "published";
  const needsConsent = sectionKey === "photos" && (!id || preview);
  const advanced = section.fields.filter((f) => f.advanced);

  return (
    <form onSubmit={submit} onChange={() => setDirty(true)} className="admin-form">
      {section.hasStatus && id && (
        <p className={published ? "admin-state admin-state-live" : "admin-state"}>
          {published ? "This is published. Visitors can see it." : "This is a draft. Visitors cannot see it yet."}
        </p>
      )}
      {section.fields.filter((f) => !f.advanced).map(row)}
      {advanced.length > 0 && (
        <details className="admin-extra">
          <summary>Extra options (you can usually skip these)</summary>
          <div className="admin-form">{advanced.map(row)}</div>
        </details>
      )}
      {needsConsent && (
        <label className="admin-consent">
          <input type="checkbox" required /> <span>I have permission to publish this photo, including a parent or guardian’s consent for children.</span>
        </label>
      )}
      <div ref={message} aria-live="polite">
        {busy && <p>Saving… please keep this page open.</p>}
        {result.error && <Alert type="error" showIcon title="Not saved" description={result.error} />}
        {result.ok && (
          <Alert type="success" showIcon title={result.ok} description={result.ok.includes("draft")
            ? "Visitors cannot see it. Press Publish when it is ready."
            : <>The website is updated. Refresh the page if you still see the old version. <a href={section.publicPath} target="_blank" rel="noopener noreferrer">Check the website (new tab)</a></>} />
        )}
      </div>
      <div className="admin-actions">
        {section.hasStatus && (
          <p><strong>Publish</strong> shows it to everyone. <strong>{published ? "Unpublish" : "Save draft"}</strong> keeps it hidden from the website.</p>
        )}
        <div className="actions">
          {section.hasStatus ? (
            <>
              <Button type="primary" htmlType="submit" name="status" value="published" disabled={busy}>{published ? "Save and keep published" : "Publish"}</Button>
              <Button htmlType="submit" name="status" value="draft" disabled={busy}>{published ? "Unpublish and save as draft" : "Save draft"}</Button>
            </>
          ) : <Button type="primary" htmlType="submit" disabled={busy}>Save changes</Button>}
          {id && section.preview && <Link href={`/admin/preview/${sectionKey}/${id}`}>Preview last saved version</Link>}
        </div>
      </div>
      {id && section.hasStatus && (
        <div className="admin-danger">
          <p>Only want to hide it? Use <strong>{published ? "Unpublish" : "Save draft"}</strong> instead of deleting.</p>
          <Popconfirm title={`Delete this ${section.singular} for good?`} description={<span className="admin-confirm">{deleteWarnings[sectionKey] ?? "This cannot be undone."}</span>}
            okText="Yes, delete" cancelText="Keep it" okButtonProps={{ danger: true }} onConfirm={remove}>
            <Button danger disabled={busy}>Delete {section.singular}</Button>
          </Popconfirm>
        </div>
      )}
    </form>
  );
}
