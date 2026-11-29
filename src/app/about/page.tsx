import type { Metadata } from "next";
import Image from "next/image";
import LinkButton from "@/components/LinkButton";
import SectionNav from "@/components/motion/SectionNav";
import { ArrowLink, Headline, SampleBadge } from "@/components/blocks";
import { club, getCommittee, getPhotos, getSettings } from "@/content";

export const metadata: Metadata = { title: "About", description: "Who Star Club is, what it focuses on, and its working committee." };

export const revalidate = 3600;

export default async function About() {
  const committee = await getCommittee();
  const { registration } = await getSettings();
  const photos = await getPhotos();
  const photo = photos[2] ?? photos[0];
  return (
    <>
      <header className="hero-about">
        <span className="hero-about-script" lang="ne" aria-hidden="true">{club.nepaliName}</span>
        <div className="container">
          <Headline lines={["A club from", "Gobaraiya"]} />
          <p className="lead">Star Club is based in {club.location}. Our focus for the first year is sports and creative activities.</p>
          <div className="actions">
            <LinkButton href="/join" type="primary" size="large">Apply for membership</LinkButton>
            <LinkButton href="/events" size="large" ghost>See our events</LinkButton>
          </div>
        </div>
      </header>
      {photo && (
        <figure className="overlap container">
          <div data-reveal="clip"><div><Image src={photo.src} alt={photo.alt} fill sizes="(max-width: 1140px) 100vw, 1108px" className="drift" /></div></div>
        </figure>
      )}
      <SectionNav label="On this page" items={[{ id: "focus", label: "Our focus" }, { id: "registration", label: "Registration" }, { id: "committee", label: "Working committee" }]} />

      <section id="focus" className="band" aria-labelledby="focus-title">
        <div className="container">
          <h2 id="focus-title" className="title-xl" data-reveal="">First-year focus</h2>
          <ol className="chapters">
            <li data-reveal="">
              <h3>Sports</h3>
              <p>Our first event listed here is a futsal tournament, the Bhuwan Memorial Futsal Cup.</p>
              <ArrowLink href="/events">See events</ArrowLink>
            </li>
            <li data-reveal="">
              <h3>Creative activities</h3>
              <p>Creative activities are our other priority. Watch the notices page for announcements.</p>
              <ArrowLink href="/notices">Read notices</ArrowLink>
            </li>
          </ol>
        </div>
      </section>

      <section id="registration" className="status-band" aria-labelledby="registration-title">
        <div className="container columns-2" data-reveal="">
          <h2 id="registration-title" className="title-lg">Registration status</h2>
          <p className="statement">{registration}</p>
        </div>
      </section>

      <section id="committee" className="band band-ink" aria-labelledby="committee-title">
        <div className="container">
          <h2 id="committee-title" className="title-xl" data-reveal="">Working committee</h2>
          {committee.names.length ? (
            <>
              {committee.sample && <p><SampleBadge /> These are placeholders, not real people.</p>}
              <ul className="people">
                {committee.names.map((name, i) => (
                  <li key={`${name}-${i}`} data-reveal="" style={{ "--i": i % 3 } as React.CSSProperties}>
                    <span aria-hidden="true">{Array.from(name)[0]}</span>{name}
                  </li>
                ))}
              </ul>
            </>
          ) : <p className="lead">Committee names will be added soon.</p>}
          <p><ArrowLink href="/contact">Contact the club</ArrowLink></p>
        </div>
      </section>
    </>
  );
}
