import type { ClubEvent, CommitteeMember, Notice, Photo, SiteSettings, SocialPost } from "./types";

export const club = {
  name: "Star Club",
  nepaliName: "स्टार क्लब",
  location: "Gobaraiya, Kanchanpur, Nepal",
  // Fallback artwork, shown only when there is no event photo. To change the home page header photo,
  // publish a photo for the newest event in the admin area and give it the lowest "Order" number.
  heroImage: "/hero-court.svg",
  heroImageAlt: "", // leave empty for a decorative illustration
  registration: "Not yet registered. Government registration is being prepared.",
};

/* Confirmed information only. Anything not yet supplied is left out. */
export const events: ClubEvent[] = [
  {
    slug: "bhuwan-memorial-futsal-cup",
    title: "Bhuwan Memorial Futsal Cup",
    category: "Sports",
    summary: "A 17-team futsal tournament organized by Star Club at Royal Futsal.",
    startDate: "2026-10-23",
    endDate: "2026-10-25",
    localDate: "Kartik 6–8, 2083",
    venue: "Royal Futsal",
    organizer: "Star Club",
    format: "A group stage, followed by a knockout round for the top 8 teams.",
    facts: [
      { label: "Teams", value: "17" },
      { label: "Groups", value: "4" },
    ],
    sponsors: [
      { name: "Perfect Ladies Shop" },
      { name: "Chiyadani" },
      { name: "Goldstar Shoes MNR" },
      { name: "Farwest Dental Home" },
    ],
    sponsorNote: "Other businesses also sponsored this event.",
  },
];

export const realNotices: Notice[] = [];
/* Club photos shipped with the website. They are shown only until photos are published in the admin area.
   To remove one, delete its line here and its file in public/photos. Order matters on the home page. */
const futsalPhoto = (n: number, alt: string): Photo => ({
  id: `futsal-cup-${n}`, src: `/photos/futsal-cup-${n}.jpeg`, alt, eventSlug: "bhuwan-memorial-futsal-cup",
});

export const bundledPhotos: Photo[] = [
  futsalPhoto(1, "A group celebrating with trophies and a winner’s board in front of the tournament banner"),
  futsalPhoto(5, "Players from two futsal teams greeting each other on the pitch"),
  futsalPhoto(2, "A large group posing in front of the tournament banner"),
  futsalPhoto(3, "A football being handed over during a ceremony beside the pitch"),
  futsalPhoto(4, "A futsal team in matching shirts posing in front of the tournament banner"),
  futsalPhoto(6, "Spectators seated beside the pitch under Nepali flags"),
];
/* Used only when Supabase is not connected. With Supabase, add posts in Admin > Social posts.
   Add real posts only: never write a caption or link that the club did not publish. */
export const realSocialPosts: SocialPost[] = [];

export const realCommittee: CommitteeMember[] = [];

export const realSettings: SiteSettings = {
  address: club.location,
  socials: [],
  isSample: false,
};
