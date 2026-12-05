"use client";

import Link from "next/link";
import MemberPhoto from "@/components/MemberPhoto";
import { useState } from "react";

export type AdminRow = { id: string; href: string; title: string; detail?: string; thumb?: string; person?: boolean; status?: "published" | "draft" };

/** Search and status filtering over rows the server has already loaded. Read-only: editing stays on each item's page. */
export default function AdminList({ rows, label }: { rows: AdminRow[]; label: string }) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<"" | "published" | "draft">("");
  const hasStatus = rows.some((r) => r.status);
  const visible = rows.filter((r) =>
    (!status || r.status === status) && `${r.title} ${r.detail ?? ""}`.toLowerCase().includes(query.trim().toLowerCase()));
  const options = [["", "All"], ["published", "Published"], ["draft", "Drafts"]] as const;

  return (
    <>
      <div className="filters">
        <label className="filter-search">
          <span>Search {label.toLowerCase()}</span>
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
        {hasStatus && (
          <div role="group" aria-label="Status" className="filter-group">
            {options.map(([value, text]) => (
              <button key={text} type="button" aria-pressed={status === value} onClick={() => setStatus(value)}>
                {text} ({value ? rows.filter((r) => r.status === value).length : rows.length})
              </button>
            ))}
          </div>
        )}
        <p className="filter-count" role="status">Showing {visible.length} of {rows.length}</p>
      </div>
      {visible.length ? (
        <ul className="admin-list">
          {visible.map((r) => (
            <li key={r.id}>
              {/* Plain img for the others: small previews of drafts, shown only to signed-in admins. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {r.person ? <MemberPhoto src={r.thumb?.startsWith("/images/") ? undefined : r.thumb} name={r.title} size={56} /> : r.thumb && <img src={r.thumb} alt="" width={64} height={48} loading="lazy" />}
              <span className="admin-list-text">
                <Link href={r.href}>{r.title}</Link>
                {r.detail && <small>{r.detail}</small>}
              </span>
              {r.status && <span className={r.status === "published" ? "status status-live" : "status"}>{r.status === "published" ? "Published" : "Draft"}</span>}
            </li>
          ))}
        </ul>
      ) : <p>No matches. Clear the search or choose “All”.</p>}
    </>
  );
}
