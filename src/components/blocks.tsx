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

/** The one banner every page uses: a darkened club photo with everything centred on it. */
export function PageHero({ photo, lines, kicker, lead, actions, children, morph, tall }: {
  photo?: { src: string; alt: string }; lines: string[]; kicker?: React.ReactNode; lead?: React.ReactNode;
  actions?: React.ReactNode; children?: React.ReactNode; morph?: string; tall?: boolean;
}) {
  const src = photo?.src ?? "/hero-court.svg";
  const picture = (
    <div className="hero-photo">
      <Image src={src} alt={photo?.alt ?? ""} fill preload sizes="100vw" unoptimized={src.endsWith(".svg")} />
    </div>
  );
  return (
    <>
      <header className={tall ? "hero hero-tall" : "hero"}>
        {morph ? <ViewTransition name={morph} share="morph" default="none">{picture}</ViewTransition> : picture}
        <div className="container hero-copy">
          {kicker && <div className="hero-kicker">{kicker}</div>}
          <Headline lines={lines} />
          {lead && <p className="lead">{lead}</p>}
          {actions && <div className="actions">{actions}</div>}
          {children}
        </div>
      </header>
      <div className="dhaka" aria-hidden="true" />
    </>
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

// export function SponsorGrid({ sponsors }: { sponsors: Sponsor[] }) {
//   return (
//     <ul className="sponsors">
//       {sponsors.map((s) => (
//         <li key={s.name}>
//           {s.logoSrc ? (
//             <Image src={s.logoSrc} alt="" width={160} height={64} className="logo-image" />
//           ) : showSamples ? (
//             <span className="logo-slot" aria-hidden="true">Sample logo</span>
//           ) : null}
//           {s.websiteUrl ? <a href={s.websiteUrl} target="_blank" rel="noopener noreferrer">{s.name}</a> : <span>{s.name}</span>}
//         </li>
//       ))}
//     </ul>
//   );
// }

export function SponsorGrid({ sponsors }: { sponsors: Sponsor[] }) {
  return (
    <ul className="sponsors">
      {sponsors.map((s) => (
        <li key={s.name}>
          {s.logoSrc && (
            s.websiteUrl ? (
              <a
                href={s.websiteUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Visit sponsor website`}
              >
                <Image
                  src={s.logoSrc}
                  alt=""
                  width={160}
                  height={64}
                  className="logo-image"
                />
              </a>
            ) : (
              <Image
                src={s.logoSrc}
                alt=""
                width={160}
                height={64}
                className="logo-image"
              />
            )
          )}
        </li>
      ))}
    </ul>
  );
}
