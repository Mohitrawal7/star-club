import type { ClubEvent, Notice, Photo, SiteSettings } from "./types";

export const club = {
  name: "Star Club",
  nepaliName: "स्टार क्लब",
  location: "Gobaraiya, Kanchanpur, Nepal",
  // To use a real photo: put it in /public (for example hero.jpg) and change these two lines.
  heroImage: "/hero-court.svg",
  heroImageAlt: "", // describe the photo here; leave empty for the decorative illustration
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
export const realCommittee: string[] = [];

export const realSettings: SiteSettings = {
  address: club.location,
  socials: [],
  isSample: false,
};
