"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function AdminNav({ links }: { links: { href: string; label: string }[] }) {
  const path = usePathname();
  return (
    <nav className="container admin-nav" aria-label="Admin">
      <Link href="/admin" aria-current={path === "/admin" ? "page" : undefined}>Dashboard</Link>
      {links.map((l) => (
        <Link key={l.href} href={l.href} aria-current={path === l.href || path.startsWith(`${l.href}/`) ? "page" : undefined}>{l.label}</Link>
      ))}
      <Link href="/">View website</Link>
    </nav>
  );
}
