"use client";

import { Alert, Button, Input, Popconfirm } from "antd";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { deleteRecord, saveRecord, type Result } from "@/lib/admin/actions";
import { otherPosition, type Field, type Section } from "@/lib/admin/sections";
import MemberPhoto from "@/components/MemberPhoto";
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
  /** Set after an event was saved without its sponsor list. */
  sponsorProblem?: boolean;
};

const deleteWarnings: Record<string, string> = {
  events: "The event page is removed, and photos linked to it are hidden as drafts. This cannot be undone.",
  sponsors: "The sponsor is removed from every event. This cannot be undone.",
};

export default function RecordForm({ sectionKey, section, id, record, events, sponsors, chosenSponsors, imageUrl, sponsorProblem }: Props) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [preview, setPreview] = useState<{ field: string; url: string }>();
  const [result, setResult] = useState<Result>(sponsorProblem ? { error: "The event was saved, but its sponsor list was not. Check the ticked sponsors and save again." } : {});
  const [removing, setRemoving] = useState(false);
  const savedPosition = String(record.position_title ?? "");
  const listed = section.fields.find((f) => f.type === "position")?.options ?? [];
  const [position, setPosition] = useState(!savedPosition || listed.includes(savedPosition) ? savedPosition : otherPosition);
  // Set synchronously, so a quick second press cannot send the same save twice.
  const sending = useRef(false);
  const message = useRef<HTMLDivElement>(null);
  useUnsavedWarning(dirty && !busy);

  // Bring the success or error message into view, especially on phones.
  useEffect(() => {
    if (result.error || result.ok) message.current?.scrollIntoView({ block: "center", behavior: "smooth" });
  }, [result]);
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview.url); }, [preview]);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (sending.current) return;
    sending.current = true;
    const element = e.currentTarget;
    const form = new FormData(element, (e.nativeEvent as SubmitEvent).submitter);
    setBusy(true);
    setResult({});
    let leaving = false;
    try {
      for (const field of section.fields.filter((f) => f.type === "image")) {
        const file = form.get(field.name);
        if (file instanceof File && file.size > 0) form.set(field.name, await shrinkImage(file));
        else form.delete(field.name);
      }
      let response: Awaited<ReturnType<typeof saveRecord>>;
      try { response = await saveRecord(sectionKey, id, form); }
      catch {
        // No reply from the server: the save may or may not have happened.
        setResult({ error: `No reply from the website, so it may not have saved. Check your internet connection. Before pressing again, open the ${section.label} list in a new tab to see whether it is already there.` });
        return;
      }
      if (response.partial && response.id) {
        setDirty(false);
        // The event exists now. Staying on the "new" page would create a second copy on the next press.
        if (!id) { leaving = true; router.replace(`/admin/${sectionKey}/${response.id}?problem=sponsors`); }
        else setResult(response);
      } else if (response.error) {
        // Stay here with everything typed. Never refresh: if sign-in has ended, that would lose it.
        setResult(response);
      } else {
        setDirty(false);
        if (sectionKey === "settings") {
          // Settings have no list, so they stay on their own page.
          setResult(response);
          router.refresh();
        } else {
          leaving = true;
          const status = form.get("status") === "published" ? "published" : "draft";
          router.replace(`/admin/${sectionKey}?done=${id ? "updated" : "created"}-${status}`);
        }
      }
    } catch (error) {
      // A problem preparing the picture on this device.
      setResult({ error: error instanceof Error ? error.message : "Something went wrong. Check your internet connection and try again." });
    } finally {
      // While the list page is opening, the buttons stay off.
      if (!leaving) { sending.current = false; setBusy(false); }
    }
  }

  async function remove() {
    if (sending.current) return;
    sending.current = true;
    setBusy(true);
    const response = await deleteRecord(sectionKey, id!).catch((): Result => ({ error: "No reply from the website. Check your connection, then look at the list before trying again." }));
    if (response.error) { setResult(response); sending.current = false; setBusy(false); }
    else { setDirty(false); router.replace(`/admin/${sectionKey}?done=deleted`); }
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
      case "position":
        return (
          <>
            <select name={field.name} id={field.name} aria-describedby={common["aria-describedby"]} value={position} onChange={(e) => setPosition(e.target.value)}>
              <option value="">Position not assigned</option>
              {field.options?.map((o) => <option key={o}>{o}</option>)}
              <option value={otherPosition}>Another position…</option>
            </select>
            {position === otherPosition && (
              <>
                <label htmlFor={`${field.name}_other`}>Position name <em>(required)</em></label>
                <Input name={`${field.name}_other`} id={`${field.name}_other`} required maxLength={field.max} defaultValue={listed.includes(savedPosition) ? "" : savedPosition} />
              </>
            )}
          </>
        );
      case "image": {
        const chosen = preview?.field === field.name ? preview.url : undefined;
        const shown = chosen ?? (removing ? undefined : imageUrl);
        const clearFile = () => {
          const input = document.getElementById(field.name) as HTMLInputElement | null;
          if (input) input.value = "";
          setPreview(undefined);
        };
        return (
          <>
            {field.fallback ? (
              <>
                {/* A newly chosen file is a temporary browser address, which the image optimiser cannot read. */}
                {chosen
                  // eslint-disable-next-line @next/next/no-img-element
                  ? <img src={chosen} alt="The photo you chose" className="admin-thumb member-photo" />
                  : <span className="admin-thumb-box"><MemberPhoto src={shown} name={value("name") || "this member"} size={120} /></span>}
                <small>{chosen ? "New photo, not saved yet." : shown ? "Current photo." : "No photo. The website shows this silhouette."}</small>
              </>
            ) : shown && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={shown} alt={chosen ? "The picture you chose" : "The current picture"} className="admin-thumb" />
            )}
            <input type="file" {...common} accept="image/jpeg,image/png,image/webp" required={field.required && !imageUrl}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) setRemoving(false);
                setPreview(file ? { field: field.name, url: URL.createObjectURL(file) } : undefined);
              }} />
            {chosen && <button type="button" className="admin-clear" onClick={clearFile}>Cancel this new picture</button>}
            {imageUrl && <small>Choose a file only if you want to replace the current picture.</small>}
            {!field.required && imageUrl && (
              <label className="admin-remove">
                <input type="checkbox" name={`remove_${field.name}`} checked={removing}
                  onChange={(e) => { if (e.target.checked) clearFile(); setRemoving(e.target.checked); }} />
                <span>Remove the current picture when I save</span>
              </label>
            )}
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
  // Gallery photos need permission when first added or replaced; a member photo when a new one is chosen.
  const personField = section.fields.find((f) => f.consent);
  const consentText = sectionKey === "photos" && (!id || preview)
    ? "I have permission to publish this photo, including a parent or guardian’s consent for children."
    : personField && preview?.field === personField.name ? personField.consent : undefined;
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
      {consentText && (
        <label className="admin-consent">
          <input type="checkbox" required key={preview?.url} /> <span>{consentText}</span>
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
