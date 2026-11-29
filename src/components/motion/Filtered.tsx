"use client";

import { useState, type ReactNode } from "react";

export type FilterGroup = { name: string; label: string; options: string[] };
export type FilterItem = { key: string; tags: Record<string, string>; text?: string; node: ReactNode };

/** Filters server-rendered items. A filter with only one real choice is not shown. */
export default function Filtered({ items, groups = [], search, className, noun }: {
  items: FilterItem[]; groups?: FilterGroup[]; search?: string; className?: string; noun: string;
}) {
  const [chosen, setChosen] = useState<Record<string, string>>({});
  const [query, setQuery] = useState("");
  const visible = items.filter((item) =>
    groups.every((g) => !chosen[g.name] || item.tags[g.name] === chosen[g.name]) &&
    (!query || item.text?.toLowerCase().includes(query.trim().toLowerCase())));
  const useful = groups
    .map((g) => ({ ...g, options: g.options.filter((o) => items.some((i) => i.tags[g.name] === o)) }))
    .filter((g) => g.options.length > 1);
  const reset = () => { setChosen({}); setQuery(""); };

  return (
    <>
      {(useful.length > 0 || search) && (
        <div className="filters">
          {useful.map((g) => (
            <div key={g.name} role="group" aria-label={g.label} className="filter-group">
              <span className="filter-label" aria-hidden="true">{g.label}</span>
              {["", ...g.options].map((option) => (
                <button key={option || "all"} type="button" aria-pressed={(chosen[g.name] ?? "") === option}
                  onClick={() => setChosen((c) => ({ ...c, [g.name]: option }))}>
                  {option || "All"}
                </button>
              ))}
            </div>
          ))}
          {search && (
            <label className="filter-search">
              <span>{search}</span>
              <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} />
            </label>
          )}
          <p className="filter-count" role="status">{visible.length} of {items.length} {noun}</p>
        </div>
      )}
      {visible.length ? (
        <ul className={className}>{visible.map((i) => <li key={i.key}>{i.node}</li>)}</ul>
      ) : (
        <p className="filter-empty">Nothing matches these filters. <button type="button" onClick={reset}>Show everything</button></p>
      )}
    </>
  );
}
