import type { Metadata } from "next";
import Link from "next/link";
import SectionNav from "@/components/motion/SectionNav";
import { Headline } from "@/components/blocks";

export const metadata: Metadata = { title: "Privacy", description: "How Star Club handles personal information and photos." };

const topics = [
  {
    id: "applications", title: "Membership applications",
    body: (
      <>
        <p>Applications are collected with Google Forms, so Google also processes what you submit. The form is expected to ask for your name, contact details, address, age confirmation, interests and consent.</p>
        <p>We use this information to review your application and contact you about it. Only the club’s two website administrators can see the responses.</p>
        <p>Unsuccessful applications are deleted after 6 months.</p>
      </>
    ),
  },
  { id: "photos", title: "Photos and names", body: <p>Committee names are listed only with each person’s agreement. Photos of identifiable children need a parent or guardian’s consent.</p> },
  { id: "visits", title: "Website visits", body: <p>We have not added advertising or analytics trackers. Our hosting provider may keep technical logs, such as IP addresses, to run and protect the website.</p> },
  { id: "removal", title: "Corrections and removal", body: <p>To ask us to correct or remove your information or a photo, <Link href="/contact">contact the club</Link>.</p> },
];

export default function Privacy() {
  return (
    <>
      <header className="hero-plain">
        <div className="container">
          <Headline lines={["Privacy notice"]} />
          <p className="lead">How the club handles personal information and photos.</p>
        </div>
      </header>
      <div className="progress" aria-hidden="true" />
      <div className="container doc">
        <SectionNav label="Privacy topics" items={topics.map(({ id, title }) => ({ id, label: title }))} />
        <div>
          {topics.map((t) => (
            <section key={t.id} id={t.id} aria-labelledby={`${t.id}-title`}>
              <h2 id={`${t.id}-title`}>{t.title}</h2>
              {t.body}
            </section>
          ))}
        </div>
      </div>
    </>
  );
}
