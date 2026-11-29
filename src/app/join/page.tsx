import type { Metadata } from "next";
import LinkButton from "@/components/LinkButton";
import { ArrowLink, Headline, SampleBadge } from "@/components/blocks";
import { getSettings } from "@/content";

export const revalidate = 3600;
export const metadata: Metadata = { title: "Join Us", description: "Apply for Star Club membership." };

const steps = [
  { title: "Read before you apply", text: "Membership rules are being finalised. Conditions, including a minimum age, may apply." },
  { title: "Send the form", text: "The form is run on Google Forms. Read the privacy notice first, and do not send citizenship documents." },
  { title: "Committee review", text: "The working committee reviews applications. Sending an application does not make you a member." },
];

export default async function Join() {
  const { membershipFormUrl, isSample } = await getSettings();
  return (
    <>
      <header className="hero-join">
        <div className="container">
          <Headline lines={["Apply for", "membership"]} />
          <p className="lead">Sending an application does not make you a member.</p>
          <div className="actions">
            <LinkButton href="#how" type="primary" size="large">How to apply</LinkButton>
            <LinkButton href="/contact" size="large" ghost>Ask a question</LinkButton>
          </div>
        </div>
      </header>
      <section id="how" className="band" aria-labelledby="how-title">
        <div className="container">
          <h2 id="how-title" className="title-xl" data-reveal="">How to apply</h2>
          <ol className="steps">
            {steps.map((s, i) => (
              <li key={s.title} data-reveal="" style={{ "--i": i } as React.CSSProperties}>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </li>
            ))}
          </ol>
          <p><ArrowLink href="/privacy">Read the privacy notice</ArrowLink></p>
        </div>
      </section>
      <section className="status-band" aria-labelledby="form-title">
        <div className="container columns-2" data-reveal="">
          <h2 id="form-title" className="title-lg">Application form</h2>
          <div>
            {membershipFormUrl ? (
              <>
                <p className="lead">The form opens on Google Forms.</p>
                <LinkButton href={membershipFormUrl} size="large">Open application form</LinkButton>
              </>
            ) : (
              <>
                <p className="statement">Applications opening soon.</p>
                {isSample && <p><SampleBadge /> The real form link will go here.</p>}
                <ArrowLink href="/notices">Watch the notices page</ArrowLink>
              </>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
