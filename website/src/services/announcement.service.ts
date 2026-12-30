import { apiClient } from "./api-client";

export type AnnouncementCategory =
  | "announcement"
  | "press"
  | "notice"
  | "achievement"
  | "general";

export interface Announcement {
  id: string;
  slug?: string;
  title: string;
  titleHi?: string | null;
  titleGu?: string | null;
  excerpt?: string | null;
  excerptHi?: string | null;
  content: string;
  contentHi?: string | null;
  category?: AnnouncementCategory;
  author?: string;
  image?: string | null;
  featured?: boolean;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateAnnouncementPayload {
  title: string;
  titleHi?: string | null;
  titleGu?: string | null;
  slug?: string;
  excerpt?: string | null;
  excerptHi?: string | null;
  content: string;
  contentHi?: string | null;
  category?: AnnouncementCategory;
  author?: string;
  image?: string | null;
  featured?: boolean;
  isPublished?: boolean;
}

export class AnnouncementService {
  static async listPublished(category?: string): Promise<Announcement[]> {
    const res = await apiClient<{
      success: boolean;
      data?: { announcements?: Announcement[] };
    }>("/api/announcements", {
      method: "GET",
      params: category && category !== "all" ? { category } : undefined,
    });
    return Array.isArray(res?.data?.announcements) ? res.data.announcements : [];
  }

  static async getByIdOrSlug(idOrSlug: string): Promise<Announcement | null> {
    try {
      const res = await apiClient<{
        success: boolean;
        data?: { announcement?: Announcement };
      }>(`/api/announcements/${encodeURIComponent(idOrSlug)}`, {
        method: "GET",
      });
      return res?.data?.announcement || null;
    } catch {
      return null;
    }
  }

  static async listAll(): Promise<Announcement[]> {
    const res = await apiClient<{
      success: boolean;
      data?: { announcements?: Announcement[] };
    }>("/api/announcements/admin", { method: "GET" });
    return Array.isArray(res?.data?.announcements) ? res.data.announcements : [];
  }

  static async create(
    payload: CreateAnnouncementPayload
  ): Promise<Announcement> {
    const res = await apiClient<{
      success: boolean;
      data: { announcement: Announcement };
    }>("/api/announcements", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    return res.data.announcement;
  }

  static async update(
    id: string,
    payload: Partial<CreateAnnouncementPayload>
  ): Promise<Announcement> {
    const res = await apiClient<{
      success: boolean;
      data: { announcement: Announcement };
    }>(`/api/announcements/${id}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
    return res.data.announcement;
  }

  static async delete(id: string): Promise<{ deleted: boolean }> {
    return apiClient<{ success: boolean; data: { deleted: boolean } }>(
      `/api/announcements/${id}`,
      {
        method: "DELETE",
      }
    ).then((res) => res.data);
  }
}
