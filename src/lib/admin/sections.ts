import { eventCategories } from "@/content/activities";

export type Field = {
  name: string;
  label: string;
  type: "text" | "textarea" | "date" | "url" | "email" | "phone" | "number" | "select" | "slug" | "image" | "event" | "sponsors" | "position";
  required?: boolean;
  max?: number;
  options?: string[];
  help?: string;
  example?: string;
  /** Rarely needed. Kept under "Extra options" so the form stays short. */
  advanced?: boolean;
  /** For images of people: the admin must confirm this before uploading a new one. */
  consent?: string;
  /** For images: shown when there is no picture. */
  fallback?: string;
};

/** Offered in the position list. "Another position" lets the admin type any other title. */
export const committeePositions = ["President", "Vice President", "Secretary", "Joint Secretary", "Treasurer", "Member"];
export const otherPosition = "__other";

export type Section = {
  table: string;
  label: string;
  singular: string;
  titleField: string;
  order: { column: string; ascending: boolean };
  hasStatus: boolean;
  preview?: boolean;
  /** One or two plain sentences: what this is and where visitors see it. */
  intro: string;
  /** Public page where this content appears. */
  publicPath: string;
  /** Consent and publishing warnings, always visible. */
  warnings?: string[];
  tips?: string[];
  fields: Field[];
};

const sortOrder: Field = { name: "sort_order", label: "Position number", type: "number", help: "Smaller numbers show first. Leave 0 if the order does not matter." };
const slug: Field = { name: "slug", label: "Page address ending", type: "slug", max: 100, advanced: true, help: "Leave empty and it is made from the title. Changing it later breaks links people have already shared." };

export const sections: Record<string, Section> = {
  events: {
    table: "events", label: "Events", singular: "event", titleField: "title",
    order: { column: "start_date", ascending: false }, hasStatus: true, preview: true,
    intro: "Matches, creative activities, volunteer work, festivals, picnics and outings.",
    publicPath: "/events",
    warnings: ["Add only confirmed dates, venues and results."],
    tips: ["Each published event gets its own page. The website marks it Upcoming, Happening now or Past from its dates.", "After saving an event, add its pictures under Photos and choose this event."],
    fields: [
      { name: "title", label: "Event name", type: "text", required: true, max: 160 },
      { name: "category", label: "Type of event", type: "select", options: [...eventCategories], required: true },
      { name: "summary", label: "Short summary", type: "textarea", required: true, max: 400, help: "One or two sentences. Shown in the event list and at the top of the event page." },
      { name: "start_date", label: "Start date", type: "date", required: true, help: "Use the English (AD) calendar here." },
      { name: "end_date", label: "End date", type: "date", required: true, help: "For a one-day event, choose the same date as the start." },
      { name: "local_date", label: "Nepali date", type: "text", max: 60, help: "Shown next to the English date.", example: "Kartik 6–8, 2083" },
      { name: "venue", label: "Venue", type: "text", required: true, max: 160, help: "Where the event takes place." },
      { name: "organizer", label: "Organizer", type: "text", required: true, max: 160, example: "Star Club" },
      { name: "format", label: "How the event works", type: "textarea", max: 1000, example: "A group stage, followed by a knockout round." },
      { name: "description", label: "Longer description or report", type: "textarea", max: 5000, help: "Before the event: what visitors should know. After it: what happened." },
      { name: "facts", label: "Key numbers", type: "textarea", max: 1000, help: "One on each line: a name, a colon (:), then the number.", example: "Teams: 17" },
      { name: "results", label: "Results and awards", type: "textarea", max: 1000, help: "One on each line: the award, a colon (:), then the winner. Leave empty until confirmed.", example: "Winner: team name" },
      { name: "sponsors", label: "Sponsors of this event", type: "sponsors", help: "Tick the businesses that sponsored it. A sponsor shows only after the sponsor itself is published." },
      { name: "sponsor_note", label: "Note under sponsors", type: "text", max: 400, example: "Other businesses also sponsored this event." },
      { name: "registration_url", label: "Registration form link", type: "url", max: 500, help: "Only if people can register. Copy the Google Form link. The button disappears after the event or the closing date." },
      { name: "registration_deadline", label: "Registration closing date", type: "date" },
      slug,
    ],
  },
  notices: {
    table: "notices", label: "Notices", singular: "notice", titleField: "title",
    order: { column: "published_at", ascending: false }, hasStatus: true, preview: true,
    intro: "Official announcements for the home page and the Notices page.",
    publicPath: "/notices",
    warnings: ["Do not include private phone numbers or documents."],
    tips: ["Put the most important information in the first sentence."],
    fields: [
      { name: "title", label: "Title", type: "text", required: true, max: 160 },
      { name: "published_at", label: "Notice date", type: "date", required: true, help: "The date shown with the notice. A future date does not delay publishing." },
      { name: "body", label: "Notice text", type: "textarea", required: true, max: 10000, help: "Leave an empty line between paragraphs." },
      slug,
    ],
  },
  photos: {
    table: "photos", label: "Photos", singular: "photo", titleField: "alt_text",
    order: { column: "sort_order", ascending: true }, hasStatus: true,
    intro: "Pictures for the Gallery, event pages, the home page and page banners.",
    publicPath: "/gallery",
    warnings: ["Publish only pictures you have permission to use. Children need a parent or guardian’s consent.", "Anyone who has a photo’s direct file link can open it, even while it is a draft.", "Publishing your first photo here replaces all the photos that came with the website, so have the ones you want to keep ready."],
    tips: ["The photos that came with the website cannot be deleted here, and they return if you remove all of your own.", "The home page banner uses the lowest position number among the newest event’s photos."],
    fields: [
      { name: "storage_path", label: "Photo", type: "image", required: true, help: "JPEG, PNG or WebP, up to 5 MB. Wide (landscape) pictures work best." },
      { name: "alt_text", label: "What is in the picture?", type: "text", required: true, max: 200, help: "Read aloud to people who cannot see it. Describe what is visible.", example: "Two futsal teams greeting each other on the pitch" },
      { name: "event_id", label: "Which event is it from?", type: "event" },
      sortOrder,
    ],
  },
  social: {
    table: "social_posts", label: "Social posts", singular: "social post", titleField: "caption",
    order: { column: "posted_on", ascending: false }, hasStatus: true,
    intro: "Posts the club has shared on Facebook and other platforms.",
    publicPath: "/",
    tips: ["Posts are not copied automatically, so add each one here. The six newest appear on the home page.", "On Facebook, use the post’s Share button, then Copy link.", "Check that the post is public, or visitors cannot open it."],
    fields: [
      { name: "platform", label: "Where was it posted?", type: "select", options: ["Facebook", "Instagram", "TikTok", "YouTube", "Other"], required: true },
      { name: "post_url", label: "Link to the post", type: "url", required: true, max: 500, help: "Paste the full link. It must start with https://" },
      { name: "caption", label: "Post text", type: "textarea", required: true, max: 500, help: "Copy the caption, or a short part of it." },
      { name: "posted_on", label: "Date it was posted", type: "date", required: true },
      { name: "image_path", label: "Picture", type: "image", help: "JPEG, PNG or WebP, up to 5 MB. Use only pictures the club may publish." },
    ],
  },
  committee: {
    table: "committee_members", label: "Working committee", singular: "committee member", titleField: "name",
    order: { column: "sort_order", ascending: true }, hasStatus: true,
    intro: "Names, positions and photos of the working committee, shown on the About page.",
    publicPath: "/about",
    warnings: ["Publish a name or photo only if that person has agreed.", "Anyone who has a photo’s direct file link can open it, even while the member is a draft."],
    fields: [
      { name: "name", label: "Full name", type: "text", required: true, max: 120 },
      { name: "position_title", label: "Position", type: "position", options: committeePositions, max: 80, help: "Until you choose one, the website shows “Position not assigned”." },
      { name: "photo_path", label: "Profile photo", type: "image", fallback: "/images/default-member.svg", consent: "This person has agreed to their photo being shown (for a child, a parent or guardian has agreed).", help: "JPEG, PNG or WebP, up to 5 MB. The face should be near the middle. Without a photo, the website shows a plain silhouette." },
      sortOrder,
    ],
  },
  sponsors: {
    table: "sponsors", label: "Sponsors", singular: "sponsor", titleField: "name",
    order: { column: "name", ascending: true }, hasStatus: true,
    intro: "Businesses that sponsor events.",
    publicPath: "/events",
    tips: ["Adding a sponsor here does not show it by itself. Publish it, then open the event and tick it."],
    fields: [
      { name: "name", label: "Business name", type: "text", required: true, max: 120 },
      { name: "logo_path", label: "Logo", type: "image", help: "Use the logo the business gave you. JPEG, PNG or WebP, up to 5 MB." },
      { name: "website_url", label: "Website or page link", type: "url", max: 500, help: "Must start with https://" },
    ],
  },
  settings: {
    table: "site_settings", label: "Contacts and settings", singular: "settings", titleField: "registration_wording",
    order: { column: "id", ascending: true }, hasStatus: false,
    intro: "Contact details, social links, the membership form and the registration statement.",
    publicPath: "/contact",
    warnings: ["Saving changes the website straight away. There is no draft.", "These details are public. Use only ones the club is happy for anyone to see."],
    tips: ["Leave a box empty to hide it."],
    fields: [
      { name: "email", label: "Public email", type: "email", max: 200 },
      { name: "phone", label: "Public phone", type: "phone", max: 25, example: "+977 followed by the number" },
      { name: "facebook_url", label: "Facebook page link", type: "url", max: 500 },
      { name: "instagram_url", label: "Instagram link", type: "url", max: 500 },
      { name: "tiktok_url", label: "TikTok link", type: "url", max: 500 },
      { name: "youtube_url", label: "YouTube link", type: "url", max: 500 },
      { name: "membership_form_url", label: "Membership application form link", type: "url", max: 500, help: "Adding a link opens applications: the Join page shows an “Open application form” button. Clear the box to close them." },
      { name: "registration_wording", label: "Registration statement", type: "textarea", required: true, max: 300, help: "Do not say the club is registered until government approval is confirmed." },
    ],
  },
};
