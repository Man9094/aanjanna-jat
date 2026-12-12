import type { Announcement } from "@/services/announcement.service";

export interface NewsArticle {
  id: string | number;
  title: string;
  titleHi?: string | null;
  excerpt: string;
  excerptHi?: string | null;
  content: string;
  contentHi?: string | null;
  date: string;
  author: string;
  category: "announcement" | "press" | "notice" | "achievement" | "general";
  image?: string | null;
  slug: string;
  featured: boolean;
}

export function mapAnnouncementToArticle(a: Announcement): NewsArticle {
  return {
    id: a.id,
    slug: a.slug || a.id,
    title: a.title,
    titleHi: a.titleHi || a.title,
    excerpt:
      a.excerpt ||
      (a.content.length > 180 ? `${a.content.slice(0, 180)}...` : a.content),
    excerptHi: a.excerptHi || a.contentHi?.slice(0, 180) || null,
    content: a.content,
    contentHi: a.contentHi || null,
    date: a.createdAt,
    author: a.author || "Mahasabha Secretariat",
    category: a.category || "announcement",
    image: a.image || null,
    featured: Boolean(a.featured),
  };
}

export const newsArticles: NewsArticle[] = [];
