"use client";

import { usePathname } from "next/navigation";
import { ViewTransition } from "react";

/** Short cross-page transition. Browsers without View Transitions simply swap pages. */
export default function PageTransition({ children }: { children: React.ReactNode }) {
  return (
    <ViewTransition key={usePathname()} enter="page-in" exit="page-out" default="none">
      <div>{children}</div>
    </ViewTransition>
  );
}
