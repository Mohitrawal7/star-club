"use client";

import AdminError from "@/components/admin/AdminError";

export default function AdminFrameError(props: { error: Error; retry: () => void }) {
  return <div className="container admin-content"><AdminError {...props} /></div>;
}
