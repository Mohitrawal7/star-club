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

export default function FocusAreas({ areas }: { areas: FocusArea[] }) {
  return (
    <section className="focus-section" aria-labelledby="focus-heading">
      <div className="container">
        <div className="focus-head">
          <h2 id="focus-heading">What we’re focusing on</h2>
          <p>Two priorities for our first year, for youth and the community in Gobaraiya.</p>
        </div>
        <ul className="focus">
          {areas.map((a) => (
            <li key={a.title} className="focus-card">
              <div className="focus-media">
                <Image src={a.image} alt={a.imageAlt} fill sizes="(max-width: 920px) 100vw, 640px" unoptimized={a.image.endsWith(".svg")} />
              </div>
              <div className="focus-body">
                <h3>{a.title}</h3>
                <p>{a.description}</p>
                {/* The link stretches over the whole card, so there is one clear target. */}
                <Link href={a.href} className="focus-link">{a.linkLabel} <ArrowRightOutlined aria-hidden="true" /></Link>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
