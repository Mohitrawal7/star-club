import PasswordForm from "@/components/admin/PasswordForm";
import { requireAdmin } from "@/lib/admin/auth";

export default async function Account() {
  await requireAdmin();
  return <><h1>Change your password</h1><p>Use at least 12 characters that you do not use anywhere else. Do not share your password with the other admin.</p><PasswordForm /></>;
}
