import { ArrowRightOutlined, CameraOutlined, StarFilled } from "@/components/icons";
import Image from "next/image";
import Link from "next/link";
import LinkButton from "@/components/LinkButton";
import FocusAreas, { type FocusArea } from "@/components/home/FocusAreas";
import { PhotoGrid, SampleBadge, Section, SponsorGrid, eventDates } from "@/components/blocks";
import { club, getNotices, getPhotos, getSettings, splitEvents } from "@/content";
import { formatDate } from "@/lib/dates";

export const revalidate = 3600; // keeps upcoming/past correct as dates change

export default async function Home() {
  const { upcoming, past } = await splitEvents();
  const featured = upcoming[0] ?? past[0];
  const allPhotos = await getPhotos();
  const notices = (await getNotices()).slice(0, 3);
  const settings = await getSettings();

  const events = [...upcoming, ...past];
  // The highlight above already shows the featured event, so list only the others.
  const moreEvents = events.filter((e) => e.slug !== featured?.slug).slice(0, 3);
  // A newly announced event may have no sponsors yet. Keep crediting the latest event that has them.
  const sponsored = events.find((e) => e.sponsors.length > 0);
  const photosOf = (slug?: string) => (slug ? allPhotos.filter((p) => p.eventSlug === slug) : []);
  const featuredPhoto = photosOf(featured?.slug)[0];
  const featuredImage = featuredPhoto?.src ?? club.heroImage;

  // Each focus card follows the newest event in its category, so admin updates appear without code changes.
  const newest = (category: "Sports" | "Creative") => events.find((e) => e.category === category);
  const focusPhoto = (slug?: string) => {
    const photos = photosOf(slug);
    return photos.find((p) => p.id !== featuredPhoto?.id) ?? photos[0];
  };
  const sports = newest("Sports");
  const creative = newest("Creative");
  const sportsPhoto = focusPhoto(sports?.slug);
  const creativePhoto = focusPhoto(creative?.slug);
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

  // Avoid repeating pictures already shown higher up, unless there are too few.
  const used = new Set([featuredPhoto?.id, sportsPhoto?.id, creativePhoto?.id]);
  const unused = allPhotos.filter((p) => !used.has(p.id));
  const photos = (unused.length >= 4 ? unused : allPhotos).slice(0, 4);

  return (
    <>
      <div className="hero">
        <Image src={club.heroImage} alt={club.heroImageAlt} fill sizes="100vw" preload unoptimized={club.heroImage.endsWith(".svg")} className="cover" />
        <div className="container hero-inner">
          <div className="hero-copy">
            <p className="hero-name"><StarFilled aria-hidden="true" /> {club.name}</p>
            <h1>Sports and creativity in Gobaraiya</h1>
            <p className="hero-lead">A club in Kanchanpur for youth and the community.</p>
            <div className="actions">
              <LinkButton href="/join" type="primary" size="large">Apply for membership</LinkButton>
              <LinkButton href="/events" size="large" ghost>View events</LinkButton>
            </div>
            <p className="hero-note">{settings.registration}</p>
          </div>
          <Link href="/gallery" className="hero-round">
            <span><CameraOutlined aria-hidden="true" /></span>
            See photos
          </Link>
        </div>
      </div>

      <FocusAreas areas={areas} />

      {featured && (
        <section className="feature">
          <div className="container feature-grid">
            <div>
              <p className="feature-kicker">{upcoming.length ? "Next event" : "Our latest event"}</p>
              <h2>{featured.title}</h2>
              <p>{eventDates(featured)}<br />{featured.venue}</p>
              {featured.facts.length > 0 && (
                <dl className="stats">
                  {featured.facts.map((f) => <div key={f.label}><dt>{f.label}</dt><dd>{f.value}</dd></div>)}
                </dl>
              )}
              {featured.format && <p>{featured.format}</p>}
              <LinkButton href={`/events/${featured.slug}`} type="primary" size="large">
                Event details <ArrowRightOutlined aria-hidden="true" />
              </LinkButton>
            </div>
            <Image src={featuredImage} alt={featuredPhoto?.alt ?? ""} width={800} height={600}
              unoptimized={featuredImage.endsWith(".svg")} sizes="(max-width: 920px) 100vw, 560px" className="feature-image" />
          </div>
        </section>
      )}

      {photos.length > 0 && (
        <Section title="Moments from the club" action={<Link href="/gallery">Open the gallery</Link>}>
          <div className={photos.length === 4 ? "mosaic" : undefined}><PhotoGrid photos={photos} /></div>
        </Section>
      )}

      <section className="next" aria-labelledby="next-heading">
        <div className="container next-grid">
          <div>
            <h2 id="next-heading">{upcoming.length > 0 ? "More events" : "What’s next"}</h2>
            {upcoming.length === 0 && (
              <p>No upcoming event has been announced yet. When one is confirmed, you’ll find it here and on the events page.</p>
            )}
            {moreEvents.length > 0 && upcoming.length > 0 && (
              <ul className="rows">
                {moreEvents.map((e) => (
                  <li key={e.slug}><Link href={`/events/${e.slug}`}>{e.title}</Link><span>{eventDates(e)}, {e.venue}</span></li>
                ))}
              </ul>
            )}
            <p><Link href="/events">All events</Link></p>
          </div>
          <div>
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
            <p><Link href="/notices">All notices</Link></p>
          </div>
        </div>
      </section>

      <section className="support" aria-labelledby="support-heading">
        <div className="container support-grid">
          <div>
            <h2 id="support-heading">Support our next event</h2>
            <p>If you or your business would like to sponsor or help with a future event, talk to us.</p>
            <LinkButton href="/contact#support" size="large" type="primary">Talk to us about support</LinkButton>
          </div>
          {sponsored && (
            <div className="support-sponsors">
              <h3>Sponsors of the {sponsored.title}</h3>
              <SponsorGrid sponsors={sponsored.sponsors} />
              {sponsored.sponsorNote && <p>{sponsored.sponsorNote}</p>}
            </div>
          )}
        </div>
      </section>

      <section className="take-part" aria-labelledby="take-part-heading">
        <div className="container">
          <h2 id="take-part-heading">Take part</h2>
          <ul className="ways">
            <li>
              <h3>Become a member</h3>
              <p>Send an application for the working committee to review. Applying does not guarantee membership.</p>
              <Link href="/join">How to apply</Link>
            </li>
            <li>
              <h3>Follow the club</h3>
              {settings.socials.length > 0 ? (
                <p className="social-row">
                  {settings.socials.map((s) => s.url
                    ? <a key={s.label} href={s.url} target="_blank" rel="noopener noreferrer">{s.label}</a>
                    : <span key={s.label}>{s.label} <SampleBadge /></span>)}
                </p>
              ) : <p>Our social media links will be added soon. Until then, check the notices page for updates.</p>}
              {settings.socials.length === 0 && <Link href="/notices">Read notices</Link>}
            </li>
            <li>
              <h3>Ask a question</h3>
              <p>Find the club’s contact details and location.</p>
              <Link href="/contact">Contact the club</Link>
            </li>
          </ul>
        </div>
      </section>
    </>
  );
}
