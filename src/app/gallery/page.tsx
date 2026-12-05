import type { Metadata } from "next";
import LinkButton from "@/components/LinkButton";
import Filtered from "@/components/motion/Filtered";
import Lightbox from "@/components/motion/Lightbox";
import { ArrowLink, PageHero } from "@/components/blocks";
import { getEvents, getPhotos } from "@/content";
import { eventCategories } from "@/content/activities";

export const revalidate = 3600;
export const metadata: Metadata = { title: "Gallery", description: "Photos from Star Club events." };

export default async function Gallery() {
  const events = await getEvents();
  const all = await getPhotos();
  const groups = [
    ...events.map((e) => ({ key: e.slug, title: e.title, href: `/events/${e.slug}`, category: e.category as string, photos: all.filter((p) => p.eventSlug === e.slug) })),
    // Includes photos whose event is not published.
    { key: "other", title: "More photos", href: "", category: "Other", photos: all.filter((p) => !events.some((e) => e.slug === p.eventSlug)) },
  ].filter((g) => g.photos.length);
  return (
    <>
      <PageHero
        photo={all[1 % (all.length || 1)]}
        lines={["Gallery"]}
        lead={all.length
          ? "Select any photo to view it full screen. Use the arrow keys, buttons or a swipe to move between photos."
          : "Photos will be added soon."}
        actions={<LinkButton href="/events" type="primary" size="large">See events</LinkButton>}
      />
      {groups.length > 0 && (
        <div className="gallery-body">
          <div className="container">
            <Filtered noun="albums" className="albums"
              groups={[{ name: "category", label: "Category", options: [...eventCategories, "Other"] }]}
              items={groups.map((g) => ({
                key: g.key,
                tags: { category: g.category },
                node: (
                  <section aria-labelledby={`album-${g.key}`}>
                    <div className="split-head">
                      <h2 id={`album-${g.key}`} className="title-lg">{g.title}</h2>
                      {g.href && <ArrowLink href={g.href}>Event details</ArrowLink>}
                    </div>
                    <Lightbox photos={g.photos} />
                  </section>
                ),
              }))} />
          </div>
        </div>
      )}
    </>
  );
}
