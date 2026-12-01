import Image from "next/image";
import { SampleBadge } from "@/components/blocks";
import type { SiteSettings, SocialPost } from "@/content/types";
import { formatDate } from "@/lib/dates";

/**
 * Posts are added by the admins and link to the original. Nothing is embedded from
 * Facebook or other platforms, so visitors are not tracked and the page stays fast.
 */
export default function SocialPosts({ posts, socials }: { posts: SocialPost[]; socials: SiteSettings["socials"] }) {
  const links = socials.filter((s) => s.url);
  // An empty section would look unfinished, so it appears once there is something to show.
  if (!posts.length && !links.length) return null;
  return (
    <section className="band band-mist" aria-labelledby="social-heading">
      <div className="container">
        <div className="split-head" data-reveal="">
          <h2 id="social-heading" className="title-xl">From our social media</h2>
          <p>{posts.length ? "Recent posts from the club." : "Follow the club to see what we post."}</p>
        </div>
        {posts.length > 0 && (
          <ul className="posts">
            {posts.map((p, i) => (
              <li key={p.id} className="post" data-reveal="" style={{ "--i": i % 3 } as React.CSSProperties}>
                {p.image && (
                  <div className="post-media">
                    <Image src={p.image} alt="" fill sizes="(max-width: 700px) 100vw, 360px" />
                  </div>
                )}
                <div className="post-body">
                  <p className="post-meta"><strong>{p.platform}</strong> <span>{formatDate(p.postedOn)}</span> {p.sample && <SampleBadge />}</p>
                  <p className="post-text">{p.caption}</p>
                  {p.url && (
                    <a href={p.url} target="_blank" rel="noopener noreferrer" className="post-link">
                      View on {p.platform === "Other" ? "the original site" : p.platform}
                      <span className="sr-only">: {p.caption.slice(0, 60)} (opens in a new tab)</span>
                    </a>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
        {links.length > 0 && (
          <p className="social-follow">
            {links.map((s) => <a key={s.label} href={s.url} target="_blank" rel="noopener noreferrer">Follow on {s.label}</a>)}
          </p>
        )}
      </div>
    </section>
  );
}
