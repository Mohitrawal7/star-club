import type { Metadata } from "next";
import { notFound } from "next/navigation";
import LinkButton from "@/components/LinkButton";
import { ArrowLink, PageHero, SampleBadge } from "@/components/blocks";
import { getNotices, getPhotos } from "@/content";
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
  const photos = await getPhotos();
  const newer = notices[index - 1];
  const older = notices[index + 1];
  return (
    <article>
      <div className="progress" aria-hidden="true" />
      <PageHero
        photo={photos[5 % (photos.length || 1)]}
        lines={[notice.title]}
        lead={<>{formatDate(notice.publishedAt)} {notice.sample && <SampleBadge />}</>}
        actions={<LinkButton href="/notices" size="large" ghost>All notices</LinkButton>}
      />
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
