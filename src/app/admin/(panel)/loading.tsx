import { Skeleton } from "antd";

/** Shown the moment a link is pressed, while the page's information is fetched. */
export default function Loading() {
  return (
    <div className="admin-loading">
      <p role="status">Loading…</p>
      <div aria-hidden="true"><Skeleton active title paragraph={{ rows: 5 }} /></div>
    </div>
  );
}
