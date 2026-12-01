"use client";

import { Button, Drawer } from "antd";
import Link, { useLinkStatus } from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const groups = [
  { title: "Content", links: [["events", "Events"], ["notices", "Notices"], ["photos", "Photos"], ["social", "Social posts"]] },
  { title: "People and partners", links: [["committee", "Working committee"], ["sponsors", "Sponsors"]] },
  { title: "Website", links: [["settings", "Contacts and settings"]] },
];

/** Marks the pressed link until its page starts to appear. */
function Pending() {
  const { pending } = useLinkStatus();
  return <span className={pending ? "admin-pending is-on" : "admin-pending"} aria-hidden="true" />;
}

type Props = { name: string; signOut: () => Promise<void>; children: React.ReactNode };

/** The admin frame: a sidebar on wide screens, and the same menu behind a Menu button on phones. */
export default function AdminShell({ name, signOut, children }: Props) {
  const path = usePathname();
  // The phone menu is open only on the page where it was opened, so moving to another page closes it.
  const [openedAt, setOpenedAt] = useState<string>();
  const close = () => setOpenedAt(undefined);

  useEffect(() => {
    // Close the phone menu if the window grows wide enough to show the sidebar.
    const wide = window.matchMedia("(min-width: 900px)");
    const hide = () => wide.matches && setOpenedAt(undefined);
    wide.addEventListener("change", hide);
    return () => wide.removeEventListener("change", hide);
  }, []);

  const menu = (label: string) => {
    const item = (href: string, text: string, current: boolean) => (
      <li key={href}>
        <Link href={href} aria-current={current ? "page" : undefined} onClick={close}>{text}<Pending /></Link>
      </li>
    );
    const inside = (key: string) => path === `/admin/${key}` || path.startsWith(`/admin/${key}/`) || path.startsWith(`/admin/preview/${key}/`);
    return (
      <nav className="admin-menu" aria-label={label}>
        <ul>{item("/admin", "Home", path === "/admin")}</ul>
        {groups.map((g) => (
          <div key={g.title}>
            <p className="admin-menu-title">{g.title}</p>
            <ul>{g.links.map(([key, text]) => item(key === "settings" ? "/admin/settings/1" : `/admin/${key}`, text, inside(key)))}</ul>
          </div>
        ))}
        <div className="admin-menu-end">
          <ul>
            {item("/admin/help", "Help guide", path === "/admin/help")}
            {item("/", "View website", false)}
          </ul>
          <details key={path === "/admin/account" ? "open" : "closed"} open={path === "/admin/account"}>
            <summary>Account</summary>
            <p className="admin-menu-name">Signed in as {name}</p>
            <ul>{item("/admin/account", "Change password", path === "/admin/account")}</ul>
            <form action={signOut}><Button htmlType="submit">Sign out</Button></form>
          </details>
        </div>
      </nav>
    );
  };

  const brand = <Link href="/admin" className="wordmark" onClick={close}>STAR CLUB admin</Link>;

  return (
    <div className="admin-shell">
      <a href="#admin-content" className="skip-link">Skip to page content</a>
      <div className="admin-side">{brand}{menu("Admin")}</div>
      <div className="admin-top">
        {brand}
        <Button onClick={() => setOpenedAt(path)} aria-haspopup="dialog" aria-expanded={openedAt === path}>☰ Menu</Button>
      </div>
      <Drawer title="Admin menu" placement="left" size={300} open={openedAt === path} onClose={close} rootClassName="admin-drawer">
        {menu("Admin menu")}
      </Drawer>
      <div id="admin-content" className="admin-content" tabIndex={-1}>{children}</div>
    </div>
  );
}
