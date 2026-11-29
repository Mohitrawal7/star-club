import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowLink, Headline, SampleBadge } from "@/components/blocks";
import { getNotices } from "@/content";
import { formatDate } from "@/lib/dates";

export const revalidate = 3600;
export const generateStaticParams = async () => (await getNotices()).map((n) => ({ slug: n.slug }));

export async function generateMetadata({ params }: PageProps<"/notices/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  return { title: (await getNotices()).find((n) => n.slug === slug)?.title };
}

export default async function NoticePage({ params }: PageProps<"/notices/[slug]">) {
  const { slug } = await params;
  const notices = await getNotices();
  const index = notices.findIndex((n) => n.slug === slug);
  const notice = notices[index];
  if (!notice) notFound();
  const newer = notices[index - 1];
  const older = notices[index + 1];
  return (
    <article>
      <div className="progress" aria-hidden="true" />
      <header className="hero-notices hero-article">
        <div className="container reading">
          <p><ArrowLink href="/notices">All notices</ArrowLink></p>
          <Headline lines={[notice.title]} className="article-title" />
          <p className="muted">{formatDate(notice.publishedAt)} {notice.sample && <SampleBadge />}</p>
        </div>
      </header>
      <div className="band">
        <div className="container reading article-body">{notice.body.map((p, i) => <p key={i} className="preline">{p}</p>)}</div>
        {(newer || older) && (
          <nav className="container reading pager" aria-label="More notices">
            {newer && <ArrowLink href={`/notices/${newer.slug}`}>Newer: {newer.title}</ArrowLink>}
            {older && <ArrowLink href={`/notices/${older.slug}`}>Older: {older.title}</ArrowLink>}
          </nav>
        )}
      </div>
    </article>
  );
}
