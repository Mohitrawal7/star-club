import { redirect } from "next/navigation";
import LoginForm from "@/components/admin/LoginForm";
import { getAdmin } from "@/lib/admin/auth";
import { supabaseConfigured } from "@/lib/supabase/env";

export default async function Login() {
  if (await getAdmin()) redirect("/admin");
  return (
    <div className="container admin-narrow">
      <h1>Admin sign in</h1>
      <p>For the club’s website admins. If you cannot sign in, ask the person who set up the website.</p>
      {supabaseConfigured ? <LoginForm /> : <p>Supabase is not connected yet. Follow the setup guide, then redeploy.</p>}
    </div>
  );
}
