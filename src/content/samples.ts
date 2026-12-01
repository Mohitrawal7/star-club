/* SAMPLE CONTENT: invented placeholders for previews only. None of this is real. */
import type { ClubEvent, Notice, SiteSettings, SocialPost } from "./types";

export const sampleResults: NonNullable<ClubEvent["results"]> = {
  sample: true,
  items: [
    { label: "Winner", value: "Sample Team A" },
    { label: "Runner-up", value: "Sample Team B" },
  ],
};

export const sampleNotices: Notice[] = [
  {
    slug: "sample-notice",
    title: "Sample notice title",
    publishedAt: "2026-11-26",
    body: ["This is a sample notice that shows how an announcement will look. It is not a real announcement."],
    sample: true,
  },
];

export const sampleSocialPosts: SocialPost[] = ["Facebook", "Instagram", "Facebook"].map((platform, i) => ({
  id: `sample-social-${i}`, platform, postedOn: "2026-11-26", sample: true,
  caption: "Sample post. Your real caption will appear here. It is not something the club has posted.",
}));

export const sampleCommittee = [1, 2, 3, 4].map((n) => ({ name: `Member name ${n}`, position: undefined, photo: undefined }));

export const sampleSettings: SiteSettings = {
  email: "club@example.com",
  phone: "98XXXXXXXX",
  address: "Gobaraiya, Kanchanpur, Nepal",
  socials: [{ label: "Sample social link" }],
  isSample: true,
};
