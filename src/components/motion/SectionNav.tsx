"use client";

import { useEffect, useState } from "react";

/** In-page links that highlight the section being read. Plain anchors, so they work without JavaScript. */
export default function SectionNav({ items, label }: { items: { id: string; label: string }[]; label: string }) {
  const [active, setActive] = useState(items[0]?.id);
  const ids = items.map((i) => i.id).join();
  useEffect(() => {
    let frame = 0;
    // The current section is the last one whose heading has passed the upper part of the screen.
    const update = () => {
      frame = 0;
      let current = ids.split(",")[0];
      for (const id of ids.split(",")) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= window.innerHeight * 0.35) current = id;
      }
      setActive(current);
    };
    const onScroll = () => { frame ||= requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, [ids]);
  return (
    <nav className="section-nav" aria-label={label}>
      <ul>
        {items.map((i) => (
          <li key={i.id}><a href={`#${i.id}`} aria-current={active === i.id ? "location" : undefined}>{i.label}</a></li>
        ))}
      </ul>
    </nav>
  );
}
