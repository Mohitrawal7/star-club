"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * One observer for every [data-reveal] element, so pages stay Server Components.
 * Only content still below the screen is hidden, so nothing flashes and nothing
 * depends on JavaScript to be readable.
 */
export default function RevealController() {
  const path = usePathname();
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const seen = new WeakSet<Element>();
    const show = (el: Element) => el.setAttribute("data-shown", "");
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        // Also show anything already scrolled past, for example after jumping to an anchor.
        if (entry.isIntersecting || entry.boundingClientRect.bottom < 0) {
          show(entry.target);
          observer.unobserve(entry.target);
        }
      }
    }, { rootMargin: "0px 0px -8% 0px" });
    const scan = () => {
      document.querySelectorAll("[data-reveal]:not([data-shown])").forEach((el) => {
        if (seen.has(el)) return;
        seen.add(el);
        if (el.getBoundingClientRect().top < window.innerHeight * 0.92) return;
        el.setAttribute("data-wait", "");
        observer.observe(el);
      });
    };
    scan();
    const mutations = new MutationObserver(scan);
    mutations.observe(document.body, { childList: true, subtree: true });
    return () => {
      observer.disconnect();
      mutations.disconnect();
      document.querySelectorAll("[data-wait]").forEach(show);
    };
  }, [path]);
  return null;
}
