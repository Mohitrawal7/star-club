import type { Metadata } from "next";
import MemberPhoto from "@/components/MemberPhoto";
import LinkButton from "@/components/LinkButton";
import SectionNav from "@/components/motion/SectionNav";
import { ArrowLink, PageHero, SampleBadge } from "@/components/blocks";
import { club, getCommittee, getPhotos, getSettings } from "@/content";
import { activities, eventCategories } from "@/content/activities";

export const metadata: Metadata = { title: "About", description: "Who Star Club is, its activities and its working committee." };

export const revalidate = 3600;

export default async function About() {
  const committee = await getCommittee();
  const { registration } = await getSettings();
  const photos = await getPhotos();
  const photo = photos[2 % (photos.length || 1)];
  return (
    <>
      <PageHero
        photo={photo}
        lines={["About Star Club"]}
        lead={`Star Club is based in ${club.location}. Our activities include sports, creative activities, volunteer work, festivals, picnics and outings.`}
        actions={<>
          <LinkButton href="/join" type="primary" size="large">Apply for membership</LinkButton>
          <LinkButton href="/events" size="large" ghost>See our events</LinkButton>
        </>}
      />
      <SectionNav label="On this page" items={[{ id: "focus", label: "Our activities" }, { id: "registration", label: "Registration" }, { id: "committee", label: "Working committee" }]} />

      <section id="focus" className="band" aria-labelledby="focus-title">
        <div className="container">
          <h2 id="focus-title" className="title-xl" data-reveal="">Our activities</h2>
          <ol className="chapters">
            {eventCategories.map((category) => (
              <li key={category} data-reveal="">
                <h3>{activities[category].title}</h3>
                <p>{category === "Sports" ? "Our first event listed here is a futsal tournament, the Bhuwan Memorial Futsal Cup." : activities[category].about}</p>
                <ArrowLink href="/events">See events</ArrowLink>
              </li>
            ))}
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
          {committee.members.length ? (
            <>
              {committee.sample && <p><SampleBadge /> These are placeholders, not real people.</p>}
              <ul className="people">
                {committee.members.map((member, i) => (
                  <li key={`${member.name}-${i}`} data-reveal="" style={{ "--i": i % 3 } as React.CSSProperties}>
                    <MemberPhoto src={member.photo} name={member.name} />
                    <div>
                      <h3>{member.name}</h3>
                      <p>{member.position ?? "Position not assigned"}</p>
                    </div>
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
