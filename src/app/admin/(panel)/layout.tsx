import { Button } from "antd";
import Link from "next/link";
import AdminNav from "@/components/admin/AdminNav";
import { signOut } from "@/lib/admin/actions";
import { requireAdmin } from "@/lib/admin/auth";
import { sections } from "@/lib/admin/sections";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  return (
    <>
      <div className="admin-bar">
        <div className="container admin-bar-row">
          <Link href="/admin" className="wordmark">STAR CLUB admin</Link>
          <form action={signOut}><Button htmlType="submit">Sign out</Button></form>
        </div>
        <AdminNav links={[
          { href: "/admin/help", label: "Help guide" },
          ...Object.entries(sections).map(([key, s]) => ({ href: `/admin/${key}`, label: s.label })),
          { href: "/admin/account", label: "Password" },
        ]} />
      </div>
      <div className="container admin-body">
        <p className="muted">Signed in as {admin.name}</p>
        {children}
      </div>
    </>
  );
}
