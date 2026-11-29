import type { Metadata } from "next";
import Link from "next/link";
import Filtered from "@/components/motion/Filtered";
import { ArrowLink, Headline, SampleBadge } from "@/components/blocks";
import { getNotices } from "@/content";
import { formatDate } from "@/lib/dates";

export const revalidate = 3600;
export const metadata: Metadata = { title: "Notices", description: "Announcements from Star Club." };

export default async function Notices() {
  const [lead, ...rest] = await getNotices();
  return (
    <>
      <header className="hero-notices">
        <div className="container">
          <Headline lines={["Notice board"]} />
          <p className="lead">Announcements from Star Club.</p>
        </div>
      </header>
      <div className="band">
        <div className="container">
          {lead ? (
            <>
              <article className="lead-story" data-reveal="">
                <p className="muted">Latest, {formatDate(lead.publishedAt)} {lead.sample && <SampleBadge />}</p>
                <h2><Link href={`/notices/${lead.slug}`}>{lead.title}</Link></h2>
                <p className="lead">{lead.body[0]?.length > 220 ? `${lead.body[0].slice(0, 220).trimEnd()}…` : lead.body[0]}</p>
                <span className="event-row-go" aria-hidden="true">Read notice</span>
              </article>
              {rest.length > 0 && (
                <section aria-labelledby="earlier">
                  <h2 id="earlier" className="title-lg">Earlier notices</h2>
                  <Filtered noun="notices" className="rows rows-large"
                    search={rest.length >= 6 ? "Search earlier notices" : undefined}
                    items={rest.map((n) => ({
                      key: n.slug, tags: {}, text: `${n.title} ${n.body.join(" ")}`,
                      node: <><Link href={`/notices/${n.slug}`}>{n.title}</Link><span>{formatDate(n.publishedAt)} {n.sample && <SampleBadge />}</span></>,
                    }))} />
                </section>
              )}
            </>
          ) : (
            <div className="empty" data-reveal="">
              <h2 className="title-lg">No notices have been published yet</h2>
              <p>Official announcements will appear here.</p>
              <p><ArrowLink href="/events">See events</ArrowLink></p>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
