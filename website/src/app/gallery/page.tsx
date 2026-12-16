"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { Images, X, ZoomIn, Download } from "lucide-react";
import PageHero from "@/components/shared/PageHero";
import { galleryImages, galleryAlbums, type GalleryImage } from "@/data/gallery";
import { useLanguage } from "@/context/LanguageContext";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const categories = [
  { key: "all", labelEn: "All Photos", labelHi: "सभी चित्र", labelGu: "તમામ તસવીરો" },
  { key: "heritage", labelEn: "Heritage", labelHi: "विरासत", labelGu: "વારસો" },
  { key: "events", labelEn: "Events", labelHi: "समारोह", labelGu: "સમારોહ" },
  { key: "cultural", labelEn: "Cultural", labelHi: "सांस्कृतिक", labelGu: "સાંસ્કૃતિક" },
  { key: "sports", labelEn: "Sports", labelHi: "खेलकूद", labelGu: "રમતગમત" },
  { key: "community", labelEn: "Community", labelHi: "समाज सेवा", labelGu: "સમાજ સેવા" },
  { key: "historical", labelEn: "Historical", labelHi: "ऐतिहासिक", labelGu: "ઐતિહાસિક" },
];

export default function GalleryPage() {
  const { language, t } = useLanguage();
  const shouldReduceMotion = useReducedMotion();
  const [filter, setFilter] = useState("all");
  const [view, setView] = useState<"photos" | "albums">("photos");
  const [lightboxImage, setLightboxImage] = useState<GalleryImage | null>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxImage(null);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const getImageTitle = (img: GalleryImage) => {
    if (language === "hi") return img.titleHi;
    if (language === "gu") return img.titleGu;
    return img.title;
  };

  const filteredPhotos = galleryImages.filter(
    (img) => filter === "all" || img.category === filter
  );

  const filteredAlbums = galleryAlbums.filter(
    (album) => filter === "all" || album.category === filter
  );

  return (
    <>
      <PageHero
        title={language === "hi" ? "चित्र दीर्घा" : language === "gu" ? "ચિત્ર દીર્ઘા" : "Photo Gallery"}
        titleHi="आँजणा जाट महासभा ऐतिहासिक छायाचित्र"
        subtitle={
          language === "hi"
            ? "एकता, सामाजिक सम्मेलन, ऐतिहासिक धरोहर एवं जनसेवा के यादगार पल।"
            : language === "gu"
            ? "એકતા, સામાજિક સંમેલનો અને જનસેવાના ઐતિહાસિક ક્ષણો."
            : "Preserving moments of unity, institutional heritage, and community service."
        }
        breadcrumbs={[
          { label: t("navGallery"), href: "/gallery" },
        ]}
      />

      <section className="py-16 md:py-24 bg-[#FFF9EC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          {/* View Toggle */}
          <div className="flex items-center justify-center gap-2 mb-6">
            <button
              type="button"
              onClick={() => setView("photos")}
              className={`px-6 py-2 rounded-full text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                view === "photos"
                  ? "bg-[#B52A12] text-white border border-[#D9A52B]/80 shadow-xs"
                  : "bg-white border border-[#29211D]/15 text-[#29211D] hover:border-[#B52A12] hover:text-[#B52A12]"
              }`}
            >
              {language === "hi" ? "तस्वीरें" : language === "gu" ? "તસવીરો" : "Photos"}
            </button>
            <button
              type="button"
              onClick={() => setView("albums")}
              className={`px-6 py-2 rounded-full text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                view === "albums"
                  ? "bg-[#B52A12] text-white border border-[#D9A52B]/80 shadow-xs"
                  : "bg-white border border-[#29211D]/15 text-[#29211D] hover:border-[#B52A12] hover:text-[#B52A12]"
              }`}
            >
              {language === "hi" ? "एल्बम" : language === "gu" ? "આલ્બમ" : "Albums"}
            </button>
          </div>

          {/* Category Filters */}
          <div className="flex flex-wrap items-center justify-center gap-2 mb-10">
            {categories.map((cat) => {
              const label =
                language === "hi" ? cat.labelHi : language === "gu" ? cat.labelGu : cat.labelEn;
              return (
                <button
                  key={cat.key}
                  type="button"
                  onClick={() => setFilter(cat.key)}
                  className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                    filter === cat.key
                      ? "bg-[#FAF2E0] text-[#B52A12] border border-[#D9A52B]"
                      : "bg-white border border-[#29211D]/12 text-[#5C4E46] hover:text-[#B52A12]"
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          {(view === "photos" ? filteredPhotos.length === 0 : filteredAlbums.length === 0) ? (
            <div className="max-w-xl mx-auto rounded-2xl border border-dashed border-[#D9A52B]/40 bg-white px-6 py-14 text-center">
              <Images size={28} className="mx-auto mb-4 text-[#B52A12]" />
              <p className="text-sm font-bold text-[#29211D]">{t("galleryPlaceholder")}</p>
              <p className="text-xs text-[#5C4E46] mt-1">
                {language === "hi"
                  ? "इस श्रेणी के सत्यापित छायाचित्र शीघ्र ही यहाँ प्रदर्शित किए जाएंगे।"
                  : language === "gu"
                  ? "આ શ્રેણીની પ્રમાણિત તસવીરો ટૂંક સમયમાં અહીં ઉપલબ્ધ થશે."
                  : "Verified photographs for this category will appear here once added."}
              </p>
            </div>
          ) : view === "photos" ? (
            /* Photos Grid — Preserves original image quality & natural aspect ratio */
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredPhotos.map((img, index) => (
                <motion.figure
                  key={img.id}
                  initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-20px" }}
                  transition={{ duration: 0.45, delay: index * 0.06, ease: EASE }}
                  className="group rounded-2xl bg-white border border-[#D9A52B]/35 overflow-hidden shadow-xs hover:shadow-md hover:border-[#B52A12]/60 transition-[border-color,box-shadow] duration-200 cursor-pointer"
                  onClick={() => setLightboxImage(img)}
                >
                  <div
                    className="relative w-full bg-[#FAF2E0]/60 overflow-hidden"
                    style={{ aspectRatio: `${img.width} / ${img.height}` }}
                  >
                    <Image
                      src={img.src}
                      alt={img.alt}
                      fill
                      loading="lazy"
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-contain p-2 transition-transform duration-300 group-hover:scale-[1.02]"
                    />
                    <div className="absolute inset-0 bg-[#29211D]/0 group-hover:bg-[#29211D]/15 transition-colors duration-200 flex items-center justify-center">
                      <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/95 text-[#B52A12] text-xs font-semibold shadow-md opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                        <ZoomIn size={14} />
                        {t("brandKitZoom")}
                      </span>
                    </div>
                  </div>
                  <figcaption className="px-4 py-3 border-t border-[#D9A52B]/20 flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-[#29211D] truncate">
                      {getImageTitle(img)}
                    </span>
                    <span className="text-[11px] font-medium text-[#5C4E46] capitalize shrink-0">
                      {img.category}
                    </span>
                  </figcaption>
                </motion.figure>
              ))}
            </div>
          ) : (
            /* Albums Grid */
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredAlbums.map((album, index) => (
                <motion.button
                  type="button"
                  key={album.id}
                  initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.45, delay: index * 0.06, ease: EASE }}
                  onClick={() => {
                    setFilter(album.category);
                    setView("photos");
                  }}
                  className="group text-left rounded-2xl overflow-hidden bg-white border border-[#D9A52B]/35 shadow-xs hover:shadow-md hover:border-[#B52A12]/60 transition-[border-color,box-shadow] duration-200 cursor-pointer"
                >
                  <div className="relative aspect-[4/3] w-full bg-[#FAF2E0]/60 overflow-hidden">
                    <Image
                      src={album.cover}
                      alt={album.title}
                      fill
                      loading="lazy"
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-contain p-3 transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="p-4 border-t border-[#D9A52B]/20 flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-bold text-[#29211D] group-hover:text-[#B52A12] transition-colors">
                        {language === "hi"
                          ? album.titleHi
                          : language === "gu"
                          ? album.titleGu
                          : album.title}
                      </h3>
                      <p className="text-xs text-[#5C4E46] mt-0.5 flex items-center gap-1.5">
                        <Images size={13} className="text-[#B52A12]" />
                        <span>
                          {album.count}{" "}
                          {language === "hi"
                            ? "चित्र"
                            : language === "gu"
                            ? "તસવીર"
                            : album.count === 1
                            ? "Photo"
                            : "Photos"}
                        </span>
                      </p>
                    </div>
                    <span className="text-xs font-semibold text-[#5C4E46]">{album.date}</span>
                  </div>
                </motion.button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* High-Resolution Lightbox Modal */}
      <AnimatePresence>
        {lightboxImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[80] bg-[#29211D]/92 flex flex-col items-center justify-center p-4 sm:p-6"
            onClick={() => setLightboxImage(null)}
            role="dialog"
            aria-modal="true"
            aria-label={getImageTitle(lightboxImage)}
          >
            <div
              className="relative max-w-5xl max-h-[92vh] w-full flex flex-col items-center"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="w-full flex items-center justify-between pb-3 text-white gap-3">
                <span className="text-xs sm:text-sm font-semibold text-[#E5B84B] truncate">
                  {getImageTitle(lightboxImage)}
                </span>
                <div className="flex items-center gap-2 shrink-0">
                  <a
                    href={lightboxImage.src}
                    download
                    className="px-3 py-1.5 rounded-lg bg-white text-[#29211D] text-xs font-semibold flex items-center gap-1.5 hover:bg-[#FAF2E0] transition-colors"
                    aria-label="Download image"
                  >
                    <Download size={14} />
                    <span className="hidden sm:inline">
                      {language === "hi" ? "डाउनलोड" : language === "gu" ? "ડાઉનલોડ" : "Download"}
                    </span>
                  </a>
                  <button
                    type="button"
                    onClick={() => setLightboxImage(null)}
                    className="p-2 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors cursor-pointer"
                    aria-label="Close preview"
                  >
                    <X size={18} />
                  </button>
                </div>
              </div>

              <div className="relative w-full h-[76vh] bg-[#FFF9EC] rounded-2xl overflow-hidden p-3 flex items-center justify-center shadow-2xl border border-[#D9A52B]/60">
                <Image
                  src={lightboxImage.src}
                  alt={lightboxImage.alt}
                  fill
                  className="object-contain p-2"
                  sizes="(max-width: 1280px) 100vw, 1200px"
                />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
