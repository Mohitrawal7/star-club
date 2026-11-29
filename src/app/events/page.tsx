import type { Metadata } from "next";
import LinkButton from "@/components/LinkButton";
import Filtered from "@/components/motion/Filtered";
import { EventRow, Headline } from "@/components/blocks";
import { club, getPhotos, splitEvents } from "@/content";
import { eventStatus } from "@/lib/dates";

export const revalidate = 3600;
export const metadata: Metadata = { title: "Events", description: "Upcoming and past Star Club events." };

export default async function Events() {
  const { upcoming, past } = await splitEvents();
  const photos = await getPhotos();
  const events = [...upcoming, ...past];
  const items = events.map((e) => {
    const photo = photos.find((p) => p.eventSlug === e.slug);
    const art = e.category === "Creative" ? "/creative-art.svg" : club.heroImage;
    return {
      key: e.slug,
      tags: { when: eventStatus(e.startDate, e.endDate), type: e.category },
      node: <EventRow event={e} image={photo?.src ?? art} imageAlt={photo?.alt ?? ""} />,
    };
  });
  return (
    <>
      <header className="hero-events">
        <div className="container hero-events-grid">
          <Headline lines={["Club", "events"]} />
          <div>
            <p className="lead">{upcoming.length
              ? "See what’s coming up and look back at past events."
              : "No upcoming event has been announced yet. You can look back at past events below."}</p>
            <div className="actions">
              <LinkButton href="/notices" size="large">Check notices</LinkButton>
              <LinkButton href="/contact#support" size="large" type="text">Support an event</LinkButton>
            </div>
          </div>
        </div>
      </header>
      <section className="band" aria-labelledby="events-list">
        <div className="container">
          <h2 id="events-list" className="sr-only">All events</h2>
          {items.length ? (
            <Filtered items={items} noun="events" className="event-rows"
              groups={[
                { name: "when", label: "When", options: ["Upcoming", "Happening now", "Past"] },
                { name: "type", label: "Type", options: ["Sports", "Creative"] },
              ]} />
          ) : <p className="lead">Events will appear here once they are announced.</p>}
        </div>
      </section>
    </>
  );
}
