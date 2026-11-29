import { ViewTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRightOutlined } from "@/components/icons";
import { showSamples } from "@/lib/flags";
import { eventStatus, formatDate } from "@/lib/dates";
import type { ClubEvent, Sponsor } from "@/content/types";

export const SampleBadge = () => <span className="sample-badge">Sample</span>;

/** A headline whose lines slide into view one after another. Each entry is one line. */
export function Headline({ lines, className = "display" }: { lines: string[]; className?: string }) {
  return (
    <h1 className={className}>
      {lines.map((line, i) => (
        <span className="line" key={i}><span style={{ "--i": i } as React.CSSProperties}>{line} </span></span>
      ))}
    </h1>
  );
}

/** A link with an arrow that moves on hover. */
export function ArrowLink({ href, children, className = "" }: { href: string; children: React.ReactNode; className?: string }) {
  return <Link href={href} className={`arrow-link ${className}`}>{children} <ArrowRightOutlined aria-hidden="true" /></Link>;
}

export const eventDates = (e: ClubEvent) => {
  const ad = e.startDate === e.endDate ? formatDate(e.startDate) : `${formatDate(e.startDate)} to ${formatDate(e.endDate)}`;
  return e.localDate ? `${e.localDate} (${ad})` : ad;
};

export const StatusMark = ({ event }: { event: ClubEvent }) => {
  const status = eventStatus(event.startDate, event.endDate);
  return <span className={`mark${status === "Past" ? "" : " mark-live"}`}>{status}</span>;
};

/** One event as a wide editorial row. The photo morphs into the event page header. */
export function EventRow({ event, image, imageAlt }: { event: ClubEvent; image: string; imageAlt: string }) {
  return (
    <article className="event-row" data-reveal="">
      <ViewTransition name={`event-${event.slug}`} share="morph" default="none">
        <div className="event-row-media">
          <Image src={image} alt={imageAlt} fill sizes="(max-width: 860px) 100vw, 660px" unoptimized={image.endsWith(".svg")} />
        </div>
      </ViewTransition>
      <div className="event-row-body">
        <p className="event-row-tags"><StatusMark event={event} /> <span>{event.category}</span></p>
        <h3><Link href={`/events/${event.slug}`}>{event.title}</Link></h3>
        <p>{event.summary}</p>
        <p className="muted">{eventDates(event)}<br />{event.venue}</p>
        <span className="event-row-go" aria-hidden="true">View event <ArrowRightOutlined /></span>
      </div>
    </article>
  );
}

export function SponsorGrid({ sponsors }: { sponsors: Sponsor[] }) {
  return (
    <ul className="sponsors">
      {sponsors.map((s) => (
        <li key={s.name}>
          {s.logoSrc ? (
            <Image src={s.logoSrc} alt="" width={160} height={64} className="logo-image" />
          ) : showSamples ? (
            <span className="logo-slot" aria-hidden="true">Sample logo</span>
          ) : null}
          {s.websiteUrl ? <a href={s.websiteUrl} target="_blank" rel="noopener noreferrer">{s.name}</a> : <span>{s.name}</span>}
        </li>
      ))}
    </ul>
  );
}
