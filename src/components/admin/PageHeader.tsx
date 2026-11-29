import Link from "next/link";

type Props = {
  title: string;
  intro: React.ReactNode;
  back?: { href: string; label: string };
  /** The page's main buttons, shown beside the title. */
  actions?: React.ReactNode;
  /** Consent and publishing warnings. Always visible. */
  warnings?: string[];
  /** Helpful extra advice. Closed until the admin opens it. */
  tips?: string[];
};

/** The same heading layout on every admin screen. */
export default function PageHeader({ title, intro, back, actions, warnings, tips }: Props) {
  return (
    <header className="admin-header">
      {back && <p className="admin-back"><Link href={back.href}>← Back to {back.label}</Link></p>}
      <div className="admin-title">
        <h1>{title}</h1>
        {actions && <div className="actions">{actions}</div>}
      </div>
      <p>{intro}</p>
      {warnings && (
        <div className="admin-warning" role="note">
          {warnings.map((w) => <p key={w}>{w}</p>)}
        </div>
      )}
      {tips && (
        <details className="admin-tips">
          <summary>Tips</summary>
          <ul>{tips.map((t) => <li key={t}>{t}</li>)}</ul>
        </details>
      )}
    </header>
  );
}
