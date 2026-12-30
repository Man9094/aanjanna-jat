export interface GalleryImage {
  id: number;
  src: string;
  alt: string;
  category: "events" | "heritage" | "cultural" | "sports" | "community" | "historical";
  title: string;
  titleHi: string;
  titleGu: string;
  date?: string;
  width: number;
  height: number;
}

export interface GalleryAlbum {
  id: number;
  title: string;
  titleHi: string;
  titleGu: string;
  cover: string;
  count: number;
  category: string;
  date: string;
}

export const galleryImages: GalleryImage[] = [
  {
    id: 1,
    src: "/images/brand-identity-kit.jpg",
    alt: "Anjana Jat Mahasabha Official Brand Identity Kit",
    category: "heritage",
    title: "Official Brand Identity Kit",
    titleHi: "आधिकारिक ब्रांड पहचान किट",
    titleGu: "સત્તાવાર બ્રાન્ડ ઓળખ કિટ",
    width: 1024,
    height: 1024,
  },
];

export const galleryAlbums: GalleryAlbum[] = [
  {
    id: 1,
    title: "Institutional Heritage",
    titleHi: "संस्थागत विरासत एवं प्रतीक",
    titleGu: "સંસ્થાકીય વારસો અને પ્રતીક",
    cover: "/images/brand-identity-kit.jpg",
    count: 1,
    category: "heritage",
    date: "2026",
  },
];
