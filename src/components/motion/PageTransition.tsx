"use client";

import { usePathname } from "next/navigation";
import { ViewTransition } from "react";

/** Short cross-page transition. Browsers without View Transitions simply swap pages. */
export default function PageTransition({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  // The admin is a work tool. A page animation there ignores clicks while it runs, and
  // keying by address would rebuild the whole admin frame on every move.
  if (path === "/admin" || path.startsWith("/admin/")) return <div>{children}</div>;
  return (
    <ViewTransition key={path} enter="page-in" exit="page-out" default="none">
      <div>{children}</div>
    </ViewTransition>
  );
}
