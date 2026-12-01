"use client";

import { Button } from "antd";
import { usePathname } from "next/navigation";

/** Shown when an admin page fails to load. Inside the panel, the menu stays on screen. */
export default function AdminError({ retry }: { error: Error; retry: () => void }) {
  const path = usePathname();
  return (
    <div role="alert">
      <h1>This page could not load</h1>
      <p>Check your internet connection, then try again. If it keeps happening, tell the person who set up the website.</p>
      <div className="actions">
        <Button type="primary" onClick={() => retry()}>Try again</Button>
        {/* A full reload is the fallback if trying again does not help. */}
        <Button href={path}>Reload the page</Button>
      </div>
    </div>
  );
}
