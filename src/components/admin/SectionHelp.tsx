import type { Section } from "@/lib/admin/sections";

/** The heading and plain-language guidance shown at the top of each admin screen. */
export default function SectionHelp({ section, title = section.label }: { section: Section; title?: string }) {
  return (
    <>
      <h1>{title}</h1>
      <p className="admin-intro">{section.intro} <a href={section.publicPath} target="_blank" rel="noopener noreferrer">See it on the website (new tab)</a></p>
      {section.tips && (
        <details className="admin-tips" open>
          <summary>Before you start</summary>
          <ul>{section.tips.map((t) => <li key={t}>{t}</li>)}</ul>
        </details>
      )}
    </>
  );
}
