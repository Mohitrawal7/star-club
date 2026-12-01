"use client";

import { Button, type ButtonProps } from "antd";
import { useRouter } from "next/navigation";
import { useEffect, useTransition } from "react";

/** An Ant Design button that is a real link and navigates without a full page reload. */
export default function LinkButton({ href, children, ...props }: ButtonProps & { href: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const internal = href.startsWith("/");
  // Prepare the destination in advance, as next/link does.
  // Admin only: public buttons keep their earlier behaviour.
  const admin = href.startsWith("/admin");
  useEffect(() => { if (admin) router.prefetch(href); }, [href, admin, router]);
  return (
    <Button
      {...props}
      href={href}
      aria-busy={pending || undefined}
      onClick={(e) => {
        if (!internal || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        start(() => router.push(href));
      }}
    >
      {children}
      {admin && pending && <span className="admin-pending is-on" aria-hidden="true" />}
    </Button>
  );
}
