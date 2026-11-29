import AdminShell from "@/components/admin/AdminShell";
import { signOut } from "@/lib/admin/actions";
import { requireAdmin } from "@/lib/admin/auth";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  return <AdminShell name={admin.name} signOut={signOut}>{children}</AdminShell>;
}
