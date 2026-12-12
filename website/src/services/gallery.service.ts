import { apiClient } from "./api-client";

export type GalleryCategory =
  | "events"
  | "heritage"
  | "cultural"
  | "sports"
  | "community"
  | "historical";

export interface GalleryAlbumItem {
  id: string;
  title: string;
  titleHi?: string | null;
  titleGu?: string | null;
  cover: string;
  category: GalleryCategory;
  date?: string | null;
  count?: number;
  isPublished: boolean;
}

export interface GalleryImageItem {
  id: string;
  albumId?: string | null;
  src: string;
  alt: string;
  title: string;
  titleHi?: string | null;
  category: GalleryCategory;
  date?: string | null;
  width: number;
  height: number;
  isPublished: boolean;
}

export class GalleryService {
  static async getPublic(category?: string) {
    const res = await apiClient<{
      success: boolean;
      data: {
        images: GalleryImageItem[];
        albums: GalleryAlbumItem[];
      };
    }>("/api/gallery", {
      method: "GET",
      params: category && category !== "all" ? { category } : undefined,
    });
    return res.data;
  }

  static async adminListAll() {
    const res = await apiClient<{
      success: boolean;
      data: { images: GalleryImageItem[]; albums: GalleryAlbumItem[] };
    }>("/api/gallery/admin", { method: "GET" });
    return res.data;
  }

  static async createImage(payload: {
    albumId?: string;
    src: string;
    alt: string;
    title: string;
    titleHi?: string;
    category: GalleryCategory;
    date?: string;
    width?: number;
    height?: number;
    isPublished?: boolean;
  }) {
    const res = await apiClient<{
      success: boolean;
      data: { image: GalleryImageItem };
    }>("/api/gallery/admin/images", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    return res.data.image;
  }

  static async deleteImage(id: string) {
    return apiClient<{ success: boolean }>(`/api/gallery/admin/images/${id}`, {
      method: "DELETE",
    });
  }

  static async createAlbum(payload: {
    title: string;
    titleHi?: string;
    titleGu?: string;
    cover: string;
    category: GalleryCategory;
    date?: string;
    isPublished?: boolean;
  }) {
    const res = await apiClient<{
      success: boolean;
      data: { album: GalleryAlbumItem };
    }>("/api/gallery/admin/albums", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    return res.data.album;
  }

  static async deleteAlbum(id: string) {
    return apiClient<{ success: boolean }>(`/api/gallery/admin/albums/${id}`, {
      method: "DELETE",
    });
  }
}
