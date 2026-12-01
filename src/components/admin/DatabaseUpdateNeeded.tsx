import { Alert } from "antd";

export default function DatabaseUpdateNeeded() {
  return <div className="admin-flash"><Alert type="warning" showIcon title="One database update is needed before you can save positions or photos"
    description={<>In Supabase, open the SQL Editor and run <code>supabase/003-committee-positions-photos.sql</code> once. Then reload this page.</>} /></div>;
}
