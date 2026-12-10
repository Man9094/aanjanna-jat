export interface Event {
  id: string | number;
  title: string;
  titleHi?: string | null;
  description: string;
  date: string;
  time?: string | null;
  location: string;
  category: "conference" | "cultural" | "sports" | "seminar" | "meeting" | "social";
  image?: string | null;
  isUpcoming: boolean;
  registrationLink?: string | null;
}

export const events: Event[] = [];
