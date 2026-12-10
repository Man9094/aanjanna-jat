import type { MetadataRoute } from "next";
import { getApiBaseUrl } from "@/services/api-client";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl =
    process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "") ||
    "https://aanjanajatmahasabha.org";

  const staticRoutes = [
    "",
    "/about",
    "/mission",
    "/history",
    "/leadership",
    "/community-members",
    "/villages",
    "/services",
    "/events",
    "/news",
    "/gallery",
    "/membership",
    "/verify",
    "/donation",
    "/scholarship",
    "/blood-donation",
    "/contact",
    "/matrimonial",
    "/business-directory",
    "/careers",
  ];

  const entries: MetadataRoute.Sitemap = staticRoutes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: "2026-12-10",
  }));

  try {
    const apiUrl = getApiBaseUrl();
    const res = await fetch(`${apiUrl}/api/announcements`, {
      next: { revalidate: 3600 },
    });
    if (res.ok) {
      const json = await res.json();
      const articles: Array<{ slug?: string; updatedAt?: string }> =
        json?.data?.announcements || [];
      for (const article of articles) {
        if (article.slug) {
          entries.push({
            url: `${baseUrl}/news/${encodeURIComponent(article.slug)}`,
            lastModified: article.updatedAt
              ? new Date(article.updatedAt).toISOString()
              : "2026-12-10",
          });
        }
      }
    }
  } catch {
    // Serve static routes if API is offline at build time
  }

  return entries;
}
