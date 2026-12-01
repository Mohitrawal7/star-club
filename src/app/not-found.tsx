import LinkButton from "@/components/LinkButton";
import { Headline } from "@/components/blocks";

export default function NotFound() {
  return (
    <div className="hero-lost">
      <div className="container">
        <p className="lost-code" aria-hidden="true">404</p>
        <Headline lines={["Page not found"]} />
        <p className="lead">The page may have moved, or the address may be mistyped.</p>
        <div className="actions">
          <LinkButton href="/" type="primary" size="large">Go to the home page</LinkButton>
          <LinkButton href="/events" size="large" ghost>See events</LinkButton>
        </div>
      </div>
    </div>
  );
}
