/* The kinds of activity, in the order they appear everywhere.
   To add one: add it here, and allow it in the database with a new SQL file like
   supabase/004-more-event-types.sql. */
export const eventCategories = ["Sports", "Creative", "Volunteer work", "Festivals", "Picnics & outings"] as const;

export type EventCategory = (typeof eventCategories)[number];

type Activity = { title: string; about: string; none: string; art: string };

export const activities: Record<EventCategory, Activity> = {
  Sports: {
    title: "Sports",
    about: "Matches that bring players, teams and supporters together on the same ground.",
    none: "No sports event has been announced yet.",
    art: "/hero-court.svg",
  },
  Creative: {
    title: "Creative activities",
    about: "Activities for making, performing and sharing creative work.",
    none: "No creative event has been announced yet.",
    art: "/creative-art.svg",
  },
  "Volunteer work": {
    title: "Volunteer work",
    about: "Giving time and effort to help our community.",
    none: "No volunteer work has been announced yet.",
    art: "/activity-art.svg",
  },
  Festivals: {
    title: "Festivals",
    about: "Celebrating festivals together.",
    none: "No festival activity has been announced yet.",
    art: "/activity-art.svg",
  },
  "Picnics & outings": {
    title: "Picnics & outings",
    about: "Picnics and holiday outings for spending time together.",
    none: "No picnic or outing has been announced yet.",
    art: "/activity-art.svg",
  },
};

/** Picture shown when an event has no photo. */
export const categoryArt = (category: EventCategory) => activities[category]?.art ?? "/activity-art.svg";
