import type { Metadata } from "next";
import { ViewTransition } from "react";
import Image from "next/image";
import { notFound } from "next/navigation";
import LinkButton from "@/components/LinkButton";
import Lightbox from "@/components/motion/Lightbox";
import SectionNav from "@/components/motion/SectionNav";
import { ArrowLink, Headline, SampleBadge, SponsorGrid, StatusMark, eventDates } from "@/components/blocks";
import { club, getEvent, getEvents, getPhotos } from "@/content";
import { todayInNepal } from "@/lib/dates";

export const revalidate = 3600;
export const generateStaticParams = async () => (await getEvents()).map((e) => ({ slug: e.slug }));

export async function generateMetadata({ params }: PageProps<"/events/[slug]">): Promise<Metadata> {
  const event = await getEvent((await params).slug);
  return event ? { title: event.title, description: event.summary } : {};
}

export default async function EventPage({ params }: PageProps<"/events/[slug]">) {
  const event = await getEvent((await params).slug);
  if (!event) notFound();

  const photos = await getPhotos(event.slug);
  const image = photos[0]?.src ?? (event.category === "Creative" ? "/creative-art.svg" : club.heroImage);
  const today = todayInNepal();
  const open = event.registrationUrl && event.endDate >= today &&
    (!event.registrationDeadline || event.registrationDeadline >= today);
  const nav = [
    { id: "details", label: "Details" },
    ...(event.results ? [{ id: "results", label: "Results" }] : []),
    ...(photos.length ? [{ id: "photos", label: "Photos" }] : []),
    ...(event.sponsors.length ? [{ id: "sponsors", label: "Sponsors" }] : []),
  ];

  return (
    <>
      <header className="hero-event">
        <ViewTransition name={`event-${event.slug}`} share="morph" default="none">
          <div className="hero-event-photo">
            <Image src={image} alt={photos[0]?.alt ?? ""} fill preload sizes="100vw" unoptimized={image.endsWith(".svg")} />
          </div>
        </ViewTransition>
        <div className="container hero-event-copy">
          <p className="event-row-tags"><StatusMark event={event} /> <span>{event.category}</span></p>
          <Headline lines={[event.title]} />
          <p className="lead">{event.summary}</p>
          <div className="actions">
            {open
              ? <LinkButton href={event.registrationUrl!} type="primary" size="large">Register for this event</LinkButton>
              : photos.length > 0 && <LinkButton href="#photos" type="primary" size="large">See photos</LinkButton>}
            <LinkButton href="#details" size="large" ghost>Event details</LinkButton>
          </div>
        </div>
      </header>
      <dl className="fact-strip">
        <div><dt>Date</dt><dd>{eventDates(event)}</dd></div>
        <div><dt>Venue</dt><dd>{event.venue}</dd></div>
        <div><dt>Organizer</dt><dd>{event.organizer}</dd></div>
      </dl>
      <div className="progress" aria-hidden="true" />
      {nav.length > 1 && <SectionNav label="Event sections" items={nav} />}

      <section id="details" className="band" aria-labelledby="details-title">
        <div className="container columns-2">
          <div data-reveal="">
            <h2 id="details-title" className="title-xl">The event</h2>
            {event.description && <p className="preline lead">{event.description}</p>}
            {event.format && <><h3>Format</h3><p className="preline lead">{event.format}</p></>}
            {!event.description && !event.format && <p className="lead">{event.summary}</p>}
          </div>
          {event.facts.length > 0 && (
            <dl className="big-facts" data-reveal="">
              {event.facts.map((f, i) => <div key={`${f.label}-${i}`}><dt>{f.label}</dt><dd>{f.value}</dd></div>)}
            </dl>
          )}
        </div>
      </section>

      {event.results && (
        <section id="results" className="band band-soft" aria-labelledby="results-title">
          <div className="container">
            <h2 id="results-title" className="title-lg" data-reveal="">Results</h2>
            {event.results.sample && <p><SampleBadge /> These results are placeholders, not the real outcome.</p>}
            <dl className="results">
              {event.results.items.map((r, i) => (
                <div key={`${r.label}-${i}`} data-reveal="" style={{ "--i": i % 3 } as React.CSSProperties}><dt>{r.label}</dt><dd>{r.value}</dd></div>
              ))}
            </dl>
          </div>
        </section>
      )}

      {photos.length > 0 && (
        <section id="photos" className="band band-ink" aria-labelledby="photos-title">
          <div className="container">
            <h2 id="photos-title" className="title-xl" data-reveal="">Photos</h2>
            <Lightbox photos={photos} />
          </div>
        </section>
      )}

      {event.sponsors.length > 0 && (
        <section id="sponsors" className="support" aria-labelledby="sponsors-title">
          <div className="container support-grid">
            <div data-reveal="">
              <h2 id="sponsors-title" className="title-lg">Sponsors of this event</h2>
              {event.sponsorNote && <p>{event.sponsorNote}</p>}
              <LinkButton href="/contact#support" type="primary">Talk to us about support</LinkButton>
            </div>
            <div data-reveal=""><SponsorGrid sponsors={event.sponsors} /></div>
          </div>
        </section>
      )}
      <div className="band"><div className="container"><ArrowLink href="/events">All events</ArrowLink></div></div>
    </>
  );
}
