export interface GalleryImage {
  id: string | number;
  src: string;
  alt: string;
  category:
    | "events"
    | "heritage"
    | "cultural"
    | "sports"
    | "community"
    | "historical";
  title: string;
  titleHi?: string | null;
  date?: string | null;
  width: number;
  height: number;
}

export interface GalleryAlbum {
  id: string | number;
  title: string;
  titleHi?: string | null;
  cover: string;
  count?: number;
  category: string;
  date?: string | null;
}

export const galleryImages: GalleryImage[] = [];
export const galleryAlbums: GalleryAlbum[] = [];
