import { ArrowRightOutlined } from "@/components/icons";
import Image from "next/image";
import Link from "next/link";

export type FocusArea = {
  title: string;
  description: string;
  image: string;
  imageAlt: string;
  href: string;
  linkLabel: string;
};

/** Two full-height panels. On wide screens the one under the pointer or keyboard focus opens wider. */
export default function FocusAreas({ areas }: { areas: FocusArea[] }) {
  return (
    <section className="focus-section" aria-labelledby="focus-heading">
      <div className="container split-head" data-reveal="">
        <h2 id="focus-heading" className="title-xl">What we’re <br />focusing on</h2>
        <p>Two priorities for our first year, for youth and the community in Gobaraiya.</p>
      </div>
      <ul className="focus">
        {areas.map((a, i) => (
          <li key={a.title} className="focus-panel" data-reveal="clip" style={{ "--i": i } as React.CSSProperties}>
            <div className="focus-media">
              <Image src={a.image} alt={a.imageAlt} fill sizes="(max-width: 860px) 100vw, 60vw" unoptimized={a.image.endsWith(".svg")} />
            </div>
            <div className="focus-body">
              <h3>{a.title}</h3>
              <p>{a.description}</p>
              {/* The link stretches over the whole panel, so there is one clear target. */}
              <Link href={a.href} className="focus-link">{a.linkLabel} <ArrowRightOutlined aria-hidden="true" /></Link>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
