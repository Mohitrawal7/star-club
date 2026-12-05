import { StarFilled } from "@/components/icons";
import Link from "next/link";
import { SampleBadge } from "@/components/blocks";
import { club } from "@/content/data";
import type { SiteSettings } from "@/content/types";
import { todayInNepal } from "@/lib/dates";

const columns = [
  { title: "The club", links: [["/about", "About"], ["/events", "Events"], ["/gallery", "Gallery"], ["/notices", "Notices"]] },
  { title: "Get involved", links: [["/join", "Apply for membership"], ["/contact#support", "Support us"], ["/contact", "Contact"]] },
] as const;

export default function SiteFooter({ settings }: { settings: SiteSettings }) {
  const hasContact = settings.email || settings.phone;
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <p className="wordmark"><StarFilled aria-hidden="true" className="wordmark-star" /> STAR CLUB</p>
          <p lang="ne">{club.nepaliName}</p>
          <p>A club in Gobaraiya, Kanchanpur, with sports, creative activities, volunteer work, festivals, picnics and outings for youth and the community.</p>
        </div>
        {columns.map((c) => (
          <nav key={c.title} aria-label={`Footer: ${c.title}`}>
            <h2>{c.title}</h2>
            <ul>{c.links.map(([href, label]) => <li key={href}><Link href={href}>{label}</Link></li>)}</ul>
          </nav>
        ))}
        <div>
          <h2>Find us</h2>
          <ul>
            <li>{club.location}</li>
            {settings.email && <li><a href={`mailto:${settings.email}`}>{settings.email}</a> {settings.isSample && <SampleBadge />}</li>}
            {settings.phone && <li>{settings.isSample ? settings.phone : <a href={`tel:${settings.phone.replace(/[^+\d]/g, "")}`}>{settings.phone}</a>} {settings.isSample && <SampleBadge />}</li>}
            {!hasContact && <li>Email and phone will be added soon.</li>}
            {settings.socials.map((s) => (
              <li key={s.label}>{s.url
                ? <a href={s.url} target="_blank" rel="noopener noreferrer">{s.label}</a>
                : <>{s.label} <SampleBadge /></>}</li>
            ))}
          </ul>
        </div>
      </div>
      <div className="container footer-base">
        <p>© {todayInNepal().slice(0, 4)} {club.name}</p>
        <p>{settings.registration}</p>
        <p><Link href="/privacy">Privacy</Link></p>
      </div>
    </footer>
  );
}
