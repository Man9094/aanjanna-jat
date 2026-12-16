import type { Metadata, Viewport } from "next";
import { cookies } from "next/headers";
import {
  Poppins,
  Cinzel,
  Playfair_Display,
  Noto_Sans_Devanagari,
  Noto_Sans_Gujarati,
  Noto_Serif_Devanagari,
  Noto_Serif_Gujarati,
} from "next/font/google";
import "./globals.css";
import PublicShell from "@/components/layout/PublicShell";
import { LanguageProvider, Language } from "@/context/LanguageContext";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  variable: "--font-loaded-poppins",
});

const cinzel = Cinzel({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-loaded-cinzel",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-loaded-playfair",
});

const notoSansDevanagari = Noto_Sans_Devanagari({
  subsets: ["devanagari"],
  display: "swap",
  variable: "--font-loaded-noto-sans-dev",
});

const notoSansGujarati = Noto_Sans_Gujarati({
  subsets: ["gujarati"],
  display: "swap",
  variable: "--font-loaded-noto-sans-guj",
});

const notoSerifDevanagari = Noto_Serif_Devanagari({
  subsets: ["devanagari"],
  display: "swap",
  variable: "--font-loaded-noto-serif-dev",
});

const notoSerifGujarati = Noto_Serif_Gujarati({
  subsets: ["gujarati"],
  display: "swap",
  variable: "--font-loaded-noto-serif-guj",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export const metadata: Metadata = {
  title: {
    default: "Anjana Jat Mahasabha | Official Community Portal",
    template: "%s",
  },
  description:
    "Official portal of Anjana Jat Mahasabha. Preserving historical heritage, upholding agricultural dignity, and building educational opportunities for youth across Rajasthan, Gujarat, and Madhya Pradesh.",
  keywords: [
    "आँजणा जाट महासभा",
    "Aanjanna Jat Mahasabha",
    "Anjana Jat Mahasabha",
    "Anjana Jat Community",
    "Jat Mahasabha",
    "Chaudhary Samaj",
    "Anjana Samaj Rajasthan Gujarat MP",
    "Digital Membership Card",
    "Gotra Directory",
    "Khet Kheda Khap",
  ],
  authors: [{ name: "Anjana Jat Mahasabha" }],
  creator: "Anjana Jat Mahasabha",
  publisher: "Anjana Jat Mahasabha",
  metadataBase: new URL("https://aanjanajatmahasabha.org"),
  alternates: {
    canonical: "https://aanjanajatmahasabha.org",
  },
  openGraph: {
    type: "website",
    locale: "hi_IN",
    alternateLocale: ["en_IN", "gu_IN"],
    url: "https://aanjanajatmahasabha.org",
    siteName: "Anjana Jat Mahasabha",
    title: "Anjana Jat Mahasabha | Official Community Portal",
    description:
      "Official community portal of Anjana Jat Mahasabha. Digital membership identity cards, Gotra registry, community announcements, and heritage records.",
    images: [
      {
        url: "/images/brand-identity-kit.jpg",
        width: 1024,
        height: 1024,
        alt: "Anjana Jat Mahasabha Official Brand Identity Kit",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Anjana Jat Mahasabha | Official Community Portal",
    description: "Together we have strength, organization brings prosperity. Jai Anjana Jat.",
    images: ["/images/brand-identity-kit.jpg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const cookieStore = await cookies();
  const rawLang = cookieStore.get("app_language")?.value;
  const initialLang: Language =
    rawLang && ["gu", "hi", "en"].includes(rawLang) ? (rawLang as Language) : "hi";

  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "आँजणा जाट महासभा",
    alternateName: ["Aanjanna Jat Mahasabha", "Anjana Jat Mahasabha", "AJM"],
    url: "https://aanjanajatmahasabha.org",
    logo: "https://aanjanajatmahasabha.org/logo.png",
    image: "https://aanjanajatmahasabha.org/images/brand-identity-kit.jpg",
    description:
      "आँजणा जाट महासभा समाज की एकता, सम्मान, कृषि स्वाभिमान, संस्कृति और विकास का आधिकारिक अखिल भारतीय संगठन है।",
    slogan: "साथ हैं तो शक्ति है, संगठन है तो समृद्धि है। जय आँजणा जाट",
    foundingLocation: {
      "@type": "Place",
      name: "Rajasthan, Gujarat & Madhya Pradesh, India",
    },
    contactPoint: {
      "@type": "ContactPoint",
      telephone: "+91-8788594494",
      contactType: "community support",
      availableLanguage: ["Hindi", "Gujarati", "English"],
    },
    sameAs: ["https://www.instagram.com/aanjanajatmahasabha"],
  };

  const breadcrumbListSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: "https://aanjanajatmahasabha.org",
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Membership Card",
        item: "https://aanjanajatmahasabha.org/membership",
      },
      {
        "@type": "ListItem",
        position: 3,
        name: "About Us",
        item: "https://aanjanajatmahasabha.org/about",
      },
      {
        "@type": "ListItem",
        position: 4,
        name: "Gallery",
        item: "https://aanjanajatmahasabha.org/gallery",
      },
    ],
  };

  const fontVariables = [
    poppins.variable,
    cinzel.variable,
    playfair.variable,
    notoSansDevanagari.variable,
    notoSansGujarati.variable,
    notoSerifDevanagari.variable,
    notoSerifGujarati.variable,
  ].join(" ");

  return (
    <html
      lang={initialLang}
      className={`h-full bg-[#FFF9EC] overflow-x-hidden ${fontVariables}`}
      suppressHydrationWarning
    >
      <head>
        <link rel="icon" href="/logo.png" type="image/png" />
        <link rel="apple-touch-icon" href="/logo.png" />
        <link rel="manifest" href="/manifest.json" />
        <meta name="theme-color" content="#B52A12" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizationSchema),
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(breadcrumbListSchema),
          }}
        />
      </head>
      <body className="min-h-full flex flex-col bg-[#FFF9EC] text-[#29211D] font-poppins antialiased selection:bg-[#B52A12]/15 selection:text-[#B52A12] overflow-x-hidden">
        <LanguageProvider initialLanguage={initialLang}>
          <PublicShell>{children}</PublicShell>
        </LanguageProvider>
      </body>
    </html>
  );
}
