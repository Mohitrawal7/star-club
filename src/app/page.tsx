import Image from "next/image";
import Link from "next/link";
import LinkButton from "@/components/LinkButton";
import FocusAreas, { type FocusArea } from "@/components/home/FocusAreas";
import Lightbox from "@/components/motion/Lightbox";
import { ArrowLink, Headline, SampleBadge, SponsorGrid, StatusMark, eventDates } from "@/components/blocks";
import { ArrowRightOutlined } from "@/components/icons";
import { club, getNotices, getPhotos, getSettings, splitEvents } from "@/content";
import { eventStatus, formatDate } from "@/lib/dates";

export const revalidate = 3600; // keeps upcoming/past correct as dates change

export default async function Home() {
  const { upcoming, past } = await splitEvents();
  const featured = upcoming[0] ?? past[0];
  const allPhotos = await getPhotos();
  const notices = (await getNotices()).slice(0, 3);
  const settings = await getSettings();

  const events = [...upcoming, ...past];
  const moreEvents = events.filter((e) => e.slug !== featured?.slug).slice(0, 3);
  // A newly announced event may have no sponsors yet. Keep crediting the latest event that has them.
  const sponsored = events.find((e) => e.sponsors.length > 0);
  const photosOf = (slug?: string) => (slug ? allPhotos.filter((p) => p.eventSlug === slug) : []);

  // Hand out photos so that the same picture is not repeated down the page while others are available.
  const used = new Set<string>();
  const take = (slug?: string) => {
    const pool = photosOf(slug);
    const photo = pool.find((p) => !used.has(p.id)) ?? pool[0];
    if (photo) used.add(photo.id);
    return photo;
  };

  // The header photo is the first photo (lowest "Order" in the admin area) of the newest event that has one.
  const heroEvent = events.find((e) => photosOf(e.slug).length > 0);
  const heroPhoto = take(heroEvent?.slug) ?? allPhotos[0];
  if (heroPhoto) used.add(heroPhoto.id);

  // Each focus panel follows the newest event in its category, so admin updates appear without code changes.
  const newest = (category: "Sports" | "Creative") => events.find((e) => e.category === category);
  const sports = newest("Sports");
  const creative = newest("Creative");
  const sportsPhoto = take(sports?.slug);
  const creativePhoto = take(creative?.slug);
  const areas: FocusArea[] = [
    {
      title: "Sports",
      description: "Matches that bring players, teams and supporters together on the same ground.",
      image: sportsPhoto?.src ?? "/hero-court.svg",
      imageAlt: sportsPhoto?.alt ?? "",
      href: sports ? `/events/${sports.slug}` : "/events",
      linkLabel: sports ? `See the ${sports.title}` : "See events",
    },
    {
      title: "Creative activities",
      description: creative ? creative.summary : "Our second priority for the first year. No creative event has been announced yet.",
      image: creativePhoto?.src ?? "/creative-art.svg",
      imageAlt: creativePhoto?.alt ?? "",
      href: creative ? `/events/${creative.slug}` : "/notices",
      linkLabel: creative ? `See ${creative.title}` : "Watch for announcements",
    },
  ];

  const featuredPhoto = take(featured?.slug);
  const unused = allPhotos.filter((p) => !used.has(p.id));
  const preview = (unused.length >= 3 ? unused : allPhotos).slice(0, 4);
  const status = featured && eventStatus(featured.startDate, featured.endDate);

  const paths = [
    { href: "/join", title: "Become a member", text: "Send an application for the working committee to review. Applying does not guarantee membership." },
    { href: "/about", title: "Get to know the club", text: "Where we are, what we focus on and our registration status." },
    { href: "/contact", title: "Ask a question", text: "Find the club’s contact details and location." },
  ];

  return (
    <>
      <section className="home-hero" aria-label="Introduction">
        <div className="home-hero-photo">
          <Image src={heroPhoto?.src ?? club.heroImage} alt={heroPhoto?.alt ?? club.heroImageAlt} fill preload sizes="(max-width: 920px) 100vw, 68vw"
            unoptimized={(heroPhoto?.src ?? club.heroImage).endsWith(".svg")} />
        </div>
        <div className="container home-hero-copy">
          <p className="hero-name" lang="ne">{club.nepaliName}</p>
          <Headline lines={["Sports and", "creativity", "in Gobaraiya"]} />
          <p className="hero-lead">A club in Kanchanpur for youth and the community.</p>
          <div className="actions">
            <LinkButton href="/join" type="primary" size="large">Apply for membership</LinkButton>
            <LinkButton href="/events" size="large" ghost>View events</LinkButton>
          </div>
          <p className="hero-note">{settings.registration}</p>
        </div>
        {featured && (
          <Link href={`/events/${featured.slug}`} className="hero-ticket">
            <span>{status === "Past" ? "Latest event" : status === "Upcoming" ? "Next event" : status}</span>
            <strong>{featured.title}</strong>
            <ArrowRightOutlined aria-hidden="true" />
          </Link>
        )}
      </section>
      <div className="dhaka" aria-hidden="true" />

      <FocusAreas areas={areas} />

      {featured && (
        <section className="spotlight" aria-labelledby="spotlight-heading">
          <div className="spotlight-photo">
            <Image src={featuredPhoto?.src ?? club.heroImage} alt={featuredPhoto?.alt ?? ""} fill sizes="100vw"
              unoptimized={(featuredPhoto?.src ?? club.heroImage).endsWith(".svg")} className="drift" />
          </div>
          <div className="container">
            <div className="spotlight-panel" data-reveal="">
              <StatusMark event={featured} />
              <h2 id="spotlight-heading" className="title-xl">{featured.title}</h2>
              <p>{eventDates(featured)}<br />{featured.venue}</p>
              {featured.facts.length > 0 && (
                <dl className="stats">
                  {featured.facts.map((f) => <div key={f.label}><dt>{f.label}</dt><dd>{f.value}</dd></div>)}
                </dl>
              )}
              {featured.format && <p>{featured.format}</p>}
              <LinkButton href={`/events/${featured.slug}`} type="primary" size="large">Event details</LinkButton>
            </div>
          </div>
        </section>
      )}

      {preview.length > 0 && (
        <section className="band" aria-labelledby="moments-heading">
          <div className="container">
            <div className="split-head" data-reveal="">
              <h2 id="moments-heading" className="title-xl">Moments from <br />the club</h2>
              <p>Select a photo to see it full screen. <ArrowLink href="/gallery">Open the gallery</ArrowLink></p>
            </div>
            <Lightbox photos={preview} layout="preview" />
          </div>
        </section>
      )}

      <section className="band band-soft" aria-labelledby="next-heading">
        <div className="container columns-2">
          <div data-reveal="">
            <h2 id="next-heading" className="title-lg">{upcoming.length > 0 ? "More events" : "What’s next"}</h2>
            {upcoming.length === 0 && (
              <p className="lead">No upcoming event has been announced yet. When one is confirmed, you’ll find it here and on the events page.</p>
            )}
            {upcoming.length > 0 && moreEvents.length > 0 && (
              <ul className="rows">
                {moreEvents.map((e) => (
                  <li key={e.slug}><Link href={`/events/${e.slug}`}>{e.title}</Link><span>{eventDates(e)}, {e.venue}</span></li>
                ))}
              </ul>
            )}
            <ArrowLink href="/events">All events</ArrowLink>
          </div>
          <div data-reveal="" style={{ "--i": 1 } as React.CSSProperties}>
            <h3>Latest notices</h3>
            {notices.length > 0 ? (
              <ul className="rows">
                {notices.map((n) => (
                  <li key={n.slug}>
                    <Link href={`/notices/${n.slug}`}>{n.title}</Link>
                    <span>{formatDate(n.publishedAt)} {n.sample && <SampleBadge />}</span>
                  </li>
                ))}
              </ul>
            ) : <p>No notices have been published yet.</p>}
            <ArrowLink href="/notices">All notices</ArrowLink>
          </div>
        </div>
      </section>

      <section className="support" aria-labelledby="support-heading">
        <div className="container support-grid">
          <div data-reveal="">
            <h2 id="support-heading" className="title-xl">Support our <br />next event</h2>
            <p>If you or your business would like to sponsor or help with a future event, talk to us.</p>
            <LinkButton href="/contact#support" size="large" type="primary">Talk to us about support</LinkButton>
          </div>
          {sponsored && (
            <div data-reveal="" style={{ "--i": 1 } as React.CSSProperties}>
              <h3>Sponsors of the {sponsored.title}</h3>
              <SponsorGrid sponsors={sponsored.sponsors} />
              {sponsored.sponsorNote && <p className="sponsor-note">{sponsored.sponsorNote}</p>}
            </div>
          )}
        </div>
      </section>

      <section className="band" aria-labelledby="take-part-heading">
        <div className="container">
          <h2 id="take-part-heading" className="title-lg" data-reveal="">Take part</h2>
          <ul className="paths">
            {paths.map((p, i) => (
              <li key={p.href} data-reveal="" style={{ "--i": i } as React.CSSProperties}>
                <Link href={p.href}>
                  <strong>{p.title}</strong>
                  <span>{p.text}</span>
                  <ArrowRightOutlined aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
          <div className="follow">
            <h3>Follow the club</h3>
            {settings.socials.length > 0 ? (
              <p className="social-row">
                {settings.socials.map((s) => s.url
                  ? <a key={s.label} href={s.url} target="_blank" rel="noopener noreferrer">{s.label}</a>
                  : <span key={s.label}>{s.label} <SampleBadge /></span>)}
              </p>
            ) : <p>Our social media links will be added soon.</p>}
          </div>
        </div>
      </section>
    </>
  );
}
