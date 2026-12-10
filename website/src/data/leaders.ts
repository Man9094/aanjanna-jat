export interface Leader {
  id: string | number;
  name: string;
  nameHi: string;
  nameGu?: string | null;
  designation: string;
  designationHi: string;
  designationGu?: string | null;
  bio: string;
  bioHi?: string | null;
  image?: string | null;
  phone?: string | null;
  email?: string | null;
  facebookUrl?: string | null;
  twitterUrl?: string | null;
  instagramUrl?: string | null;
  linkedinUrl?: string | null;
  social?: {
    facebook?: string;
    twitter?: string;
    instagram?: string;
    linkedin?: string;
  };
  category: "national" | "youth" | "women" | "district";
}

export interface ExecutiveMember {
  id: string | number;
  name: string;
  nameHi: string;
  nameGu?: string | null;
  designation: string;
  designationHi: string;
  designationGu?: string | null;
  state: "gujarat" | "mp" | "rajasthan";
  district: string;
  phone?: string | null;
  image?: string | null;
}

export const leaders: Leader[] = [];
export const communityExecutiveMembers: ExecutiveMember[] = [];
