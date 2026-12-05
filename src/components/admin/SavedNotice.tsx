"use client";

import { Alert } from "antd";
import { useEffect } from "react";

/** The message shown on a list after saving or deleting. */
export default function SavedNotice({ title, children }: { title: string; children: React.ReactNode }) {
  // Drop ?done= from the address, so reloading or going back does not announce it again.
  useEffect(() => { window.history.replaceState(null, "", window.location.pathname); }, []);
  return <div className="admin-flash" role="status"><Alert type="success" showIcon closable title={title} description={children} /></div>;
}
