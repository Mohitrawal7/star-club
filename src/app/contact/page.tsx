import type { Metadata } from "next";
import LinkButton from "@/components/LinkButton";
import CopyButton from "@/components/motion/CopyButton";
import { ArrowLink, PageHero, SampleBadge } from "@/components/blocks";
import { getPhotos, getSettings } from "@/content";

export const revalidate = 3600;
export const metadata: Metadata = { title: "Contact", description: "Contact Star Club or ask about supporting its activities." };

export default async function Contact() {
  const { email, phone, address, socials, isSample } = await getSettings();
  const photos = await getPhotos();
  const reachable = Boolean(email || phone);
  const direct = [
    email && { label: "Email", value: email, href: `mailto:${email}` },
    phone && { label: "Phone", value: phone, href: `tel:${phone.replace(/[^+\d]/g, "")}` },
  ].filter((x): x is { label: string; value: string; href: string } => Boolean(x));
  return (
    <>
      <PageHero
        photo={photos[2 % (photos.length || 1)]}
        lines={["Talk to the club"]}
        lead={reachable ? "Choose the way that suits you." : "Our email and phone number will be added soon."}
        actions={<LinkButton href="#support" type="primary" size="large">Support us</LinkButton>}
      />
      <section className="band" aria-labelledby="reach-title">
        <div className="container">
          <h2 id="reach-title" className="sr-only">Contact details</h2>
          <ul className="reach">
            {direct.map((d) => (
              <li key={d.label} data-reveal="">
                <span className="reach-label">{d.label} {isSample && <SampleBadge />}</span>
                {/* Sample details are never clickable. */}
                {isSample ? <span className="reach-value">{d.value}</span> : <a className="reach-value" href={d.href}>{d.value}</a>}
                {!isSample && <CopyButton value={d.value} label={d.label.toLowerCase()} />}
              </li>
            ))}
            <li data-reveal="">
              <span className="reach-label">Location</span>
              <span className="reach-value">{address}</span>
            </li>
            {socials.length > 0 && (
              <li data-reveal="">
                <span className="reach-label">Follow us {isSample && <SampleBadge />}</span>
                <span className="reach-value social-row">
                  {socials.map((s) => s.url
                    ? <a key={s.label} href={s.url} rel="noopener noreferrer" target="_blank">{s.label}</a>
                    : <span key={s.label}>{s.label}</span>)}
                </span>
              </li>
            )}
          </ul>
        </div>
      </section>
      <section id="support" className="support" aria-labelledby="support-title">
        <div className="container columns-2" data-reveal="">
          <h2 id="support-title" className="title-xl">Support us</h2>
          <div>
            <p>If you or your business would like to sponsor or support a future event, contact the club{reachable ? " using the details above." : " once our contact details are published here."}</p>
            {email && !isSample
              ? <LinkButton href={`mailto:${email}?subject=${encodeURIComponent("Supporting a Star Club event")}`} type="primary" size="large">Email us about support</LinkButton>
              : <ArrowLink href="/events">See the events we have held</ArrowLink>}
          </div>
        </div>
      </section>
    </>
  );
}
