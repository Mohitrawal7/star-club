"use client";

import { MenuOutlined, StarFilled } from "@ant-design/icons";
import { Button, Drawer } from "antd";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import LinkButton from "./LinkButton";

const links = [
  ["/", "Home"], ["/about", "About"], ["/events", "Events"],
  ["/gallery", "Gallery"], ["/notices", "Notices"], ["/contact", "Contact"],
] as const;

const subscribe = (change: () => void) => {
  window.addEventListener("scroll", change, { passive: true });
  return () => window.removeEventListener("scroll", change);
};

export default function SiteHeader() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const scrolled = useSyncExternalStore(subscribe, () => window.scrollY > 24, () => false);

  useEffect(() => {
    // Close the mobile menu if the window grows to desktop size.
    const wide = window.matchMedia("(min-width: 920px)");
    const close = () => wide.matches && setOpen(false);
    wide.addEventListener("change", close);
    return () => wide.removeEventListener("change", close);
  }, []);

  if (path.startsWith("/admin")) return null;
  // Only pages that open on a dark photograph start with a see-through header.
  const overPhoto = path === "/" || /^\/events\/.+/.test(path);
  const items = links.map(([href, label], i) => {
    const active = href === "/" ? path === "/" : path.startsWith(href);
    return (
      <Link key={href} href={href} aria-current={active ? "page" : undefined} onClick={() => setOpen(false)}
        style={{ "--i": i } as React.CSSProperties}>
        {label}
      </Link>
    );
  });

  return (
    <header className={`header${scrolled || !overPhoto ? " header-solid" : ""}`}>
      <div className="container header-row">
        <Link href="/" className="wordmark"><StarFilled aria-hidden="true" className="wordmark-star" /> STAR CLUB</Link>
        <nav className="nav-desktop" aria-label="Main">{items}</nav>
        <div className="header-actions">
          <LinkButton href="/join" type="primary">Join Us</LinkButton>
          <Button className="nav-toggle" icon={<MenuOutlined />} aria-label="Open menu" aria-expanded={open} onClick={() => setOpen(true)} />
        </div>
      </div>
      <Drawer title="Menu" open={open} onClose={() => setOpen(false)} size={320} rootClassName="menu-drawer">
        <nav className="nav-mobile" aria-label="Main">{items}</nav>
      </Drawer>
    </header>
  );
}
