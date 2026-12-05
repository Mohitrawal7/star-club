import type { Section } from "./sections";

/** Turns ?done=… into a message. Anything unrecognised shows nothing. */
export function savedMessage(section: Section, done: unknown) {
  const name = section.singular.charAt(0).toUpperCase() + section.singular.slice(1);
  if (done === "deleted") return { title: `${name} deleted`, detail: "It has been removed.", live: false };
  const match = typeof done === "string" ? /^(created|updated)-(published|draft)$/.exec(done) : null;
  if (!match) return null;
  const [, action, status] = match;
  const live = status === "published";
  return {
    title: `${name} ${action} successfully`,
    detail: live ? "It is published. Refresh the website if you still see the old version."
      : "It is saved as a draft, so visitors cannot see it.",
    live,
  };
}
