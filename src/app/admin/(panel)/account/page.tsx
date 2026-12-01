import PageHeader from "@/components/admin/PageHeader";
import PasswordForm from "@/components/admin/PasswordForm";
import { requireAdmin } from "@/lib/admin/auth";

export default async function Account() {
  await requireAdmin();
  return <><PageHeader title="Change password" intro="Use at least 12 characters that you do not use anywhere else. Do not share your password with the other admin." /><PasswordForm /></>;
}
