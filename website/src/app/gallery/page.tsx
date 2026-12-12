"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Images, X, ChevronLeft, ChevronRight } from "lucide-react";
import PageHero from "@/components/shared/PageHero";
import {
  galleryImages as staticImages,
  galleryAlbums as staticAlbums,
  type GalleryImage,
  type GalleryAlbum,
} from "@/data/gallery";
import { GalleryService } from "@/services/gallery.service";
import { useLanguage } from "@/context/LanguageContext";

const categories = [
  { key: "all", labelEn: "All Photos", labelHi: "सभी चित्र", labelGu: "તમામ તસવીરો" },
  { key: "events", labelEn: "Events", labelHi: "समारोह", labelGu: "સમારોહ" },
  { key: "heritage", labelEn: "Heritage", labelHi: "विरासत", labelGu: "વારસો" },
  { key: "cultural", labelEn: "Cultural", labelHi: "सांस्कृतिक", labelGu: "સાંસ્કૃતિક" },
  { key: "sports", labelEn: "Sports", labelHi: "खेलकूद", labelGu: "રમતગમત" },
  { key: "community", labelEn: "Community", labelHi: "समाज सेवा", labelGu: "સમાજ સેવા" },
  { key: "historical", labelEn: "Historical", labelHi: "ऐतिहासिक", labelGu: "ઐતિહાસિક" },
];

const gradients = [
  "from-[#FAF2E0] to-[#FFF9EC]",
  "from-[#FFF9EC] to-[#FAF2E0]",
  "from-[#FAF2E0] to-[#FAF2E0]",
  "from-[#FFF9EC] to-[#FFF9EC]",
];

export default function GalleryPage() {
  const { language, t } = useLanguage();
  const [filter, setFilter] = useState("all");
  const [view, setView] = useState<"photos" | "albums">("photos");
  const [lightbox, setLightbox] = useState<number | null>(null);
  const [images, setImages] = useState<GalleryImage[]>(staticImages);
  const [albums, setAlbums] = useState<GalleryAlbum[]>(staticAlbums);

  useEffect(() => {
    GalleryService.getPublic()
      .then((res) => {
        if (res?.images && res.images.length > 0) setImages(res.images);
        if (res?.albums && res.albums.length > 0) setAlbums(res.albums);
      })
      .catch(() => {
        // Keep static fallback if backend is offline
      });
  }, []);

  const filtered = images.filter(
    (img) => filter === "all" || img.category === filter
  );
  const filteredAlbums = albums.filter(
    (a) => filter === "all" || a.category === filter
  );

  useEffect(() => {
    if (lightbox === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightbox(null);
      if (e.key === "ArrowRight") {
        setLightbox((prev) =>
          prev === null ? null : (prev + 1) % filtered.length
        );
      }
      if (e.key === "ArrowLeft") {
        setLightbox((prev) =>
          prev === null
            ? null
            : (prev - 1 + filtered.length) % filtered.length
        );
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightbox, filtered.length]);

  const activePhoto =
    lightbox !== null && filtered[lightbox] ? filtered[lightbox] : null;

  return (
    <>
      <PageHero
        title={
          language === "hi"
            ? "चित्र दीर्घा"
            : language === "gu"
            ? "ચિત્ર દીર્ઘા"
            : "Photo Gallery"
        }
        titleHi="आँजणा जाट महासभा ऐतिहासिक छायाचित्र"
        subtitle={
          language === "hi"
            ? "एकता, सामाजिक सम्मेलन, ऐतिहासिक धरोहर एवं जनसेवा के यादगार पल।"
            : language === "gu"
            ? "એકતા, સામાજિક સંમેલનો અને જનસેવાના ઐતિહાસિક ક્ષણો."
            : "Capturing moments of unity, celebration, heritage, and community service."
        }
        breadcrumbs={[
          {
            label:
              language === "hi"
                ? "गैलरी"
                : language === "gu"
                ? "ગેલેરી"
                : "Gallery",
            href: "/gallery",
          },
        ]}
      />

      <section className="py-16 md:py-24 bg-[#FFF9EC]">
        <div className="max-w-7xl mx-auto px-6">
          {/* View Toggle */}
          <div className="flex items-center justify-center gap-2 mb-6">
            <button
              onClick={() => setView("photos")}
              className={`px-6 py-2 rounded-full text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                view === "photos"
                  ? "bg-[#B52A12] text-white border border-[#D9A52B] shadow-sm"
                  : "bg-white border border-[#29211D]/15 text-[#29211D] hover:border-[#B52A12]"
              }`}
            >
              {language === "hi"
                ? "तस्वीरें"
                : language === "gu"
                ? "તસવીરો"
                : "Photos"}
            </button>
            <button
              onClick={() => setView("albums")}
              className={`px-6 py-2 rounded-full text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                view === "albums"
                  ? "bg-[#B52A12] text-white border border-[#D9A52B] shadow-sm"
                  : "bg-white border border-[#29211D]/15 text-[#29211D] hover:border-[#B52A12]"
              }`}
            >
              {language === "hi"
                ? "एल्बम"
                : language === "gu"
                ? "આલ્બમ"
                : "Albums"}
            </button>
          </div>

          {/* Category Filters */}
          <div className="flex flex-wrap items-center justify-center gap-2 mb-10">
            {categories.map((cat) => {
              const label =
                language === "hi"
                  ? cat.labelHi
                  : language === "gu"
                  ? cat.labelGu
                  : cat.labelEn;
              return (
                <button
                  key={cat.key}
                  onClick={() => {
                    setFilter(cat.key);
                    setLightbox(null);
                  }}
                  className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                    filter === cat.key
                      ? "bg-[#FAF2E0] text-[#B52A12] border border-[#D9A52B]"
                      : "bg-white border border-[#29211D]/10 text-[#5C4E46] hover:text-[#B52A12]"
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          {(view === "photos"
            ? filtered.length === 0
            : filteredAlbums.length === 0) && (
            <div className="max-w-xl mx-auto rounded-2xl border border-dashed border-[#D9A52B]/40 bg-white px-6 py-14 text-center">
              <Images size={28} className="mx-auto mb-4 text-[#B52A12]" />
              <p className="text-sm font-bold text-[#29211D]">
                {t("galleryPlaceholder")}
              </p>
              <p className="text-xs text-[#5C4E46] mt-1">
                {language === "hi"
                  ? "सत्यापित छायाचित्र शीघ्र ही यहाँ प्रदर्शित किए जाएंगे।"
                  : language === "gu"
                  ? "પ્રમાણિત તસવીરો ટૂંક સમયમાં અહીં ઉપલબ્ધ થશે."
                  : "Verified event archives will be displayed here once curated."}
              </p>
            </div>
          )}

          {view === "photos" ? (
            /* Photo Grid */
            <div className="columns-2 md:columns-3 lg:columns-4 gap-4 space-y-4">
              {filtered.map((img, index) => (
                <motion.div
                  key={img.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true, margin: "-20px" }}
                  transition={{ duration: 0.4, delay: (index % 4) * 0.08 }}
                  className={`group relative rounded-2xl overflow-hidden cursor-pointer border border-[#D9A52B]/40 bg-gradient-to-br ${gradients[index % gradients.length]} break-inside-avoid`}
                  style={{
                    aspectRatio: `${img.width || 4}/${img.height || 3}`,
                  }}
                  onClick={() => setLightbox(index)}
                >
                  {img.src && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={img.src}
                      alt={img.alt || img.title}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover"
                    />
                  )}
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/45 transition-colors duration-300" />
                  <div className="absolute inset-0 flex items-end p-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <div>
                      <p className="text-white font-semibold text-sm">
                        {language === "hi" && img.titleHi
                          ? img.titleHi
                          : img.title}
                      </p>
                      <p className="text-white/75 text-xs capitalize">
                        {img.category}
                      </p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            /* Albums Grid */
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
              {filteredAlbums.map((album, index) => (
                <motion.div
                  key={album.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: index * 0.1 }}
                  onClick={() => {
                    setFilter(album.category);
                    setView("photos");
                  }}
                  className={`group relative rounded-2xl overflow-hidden cursor-pointer border border-[#D9A52B]/40 bg-gradient-to-br ${gradients[index % gradients.length]} aspect-[4/3]`}
                >
                  {album.cover && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={album.cover}
                      alt={album.title}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                  <div className="absolute bottom-0 inset-x-0 p-5">
                    <h3 className="text-white font-bold text-lg">
                      {language === "hi" && album.titleHi
                        ? album.titleHi
                        : album.title}
                    </h3>
                    <div className="flex items-center gap-2 text-white/80 text-xs mt-1">
                      <Images size={14} />
                      <span>{album.count ?? 0} Photos</span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Lightbox Modal */}
      <AnimatePresence>
        {activePhoto && lightbox !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#29211D]/92 flex items-center justify-center p-4"
            onClick={() => setLightbox(null)}
          >
            <button
              type="button"
              onClick={() => setLightbox(null)}
              aria-label="Close lightbox"
              className="absolute top-5 right-5 w-11 h-11 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer"
            >
              <X size={20} />
            </button>

            {filtered.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightbox(
                      (lightbox - 1 + filtered.length) % filtered.length
                    );
                  }}
                  aria-label="Previous photo"
                  className="absolute left-4 sm:left-6 w-11 h-11 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer"
                >
                  <ChevronLeft size={22} />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightbox((lightbox + 1) % filtered.length);
                  }}
                  aria-label="Next photo"
                  className="absolute right-4 sm:right-6 w-11 h-11 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer"
                >
                  <ChevronRight size={22} />
                </button>
              </>
            )}

            <div
              className="max-w-4xl w-full flex flex-col items-center gap-3"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="max-h-[78vh] overflow-hidden rounded-2xl border-2 border-[#D9A52B] bg-black shadow-2xl">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={activePhoto.src}
                  alt={activePhoto.alt || activePhoto.title}
                  className="max-h-[78vh] w-auto object-contain"
                />
              </div>
              <div className="text-center text-white">
                <p className="text-base font-bold">
                  {language === "hi" && activePhoto.titleHi
                    ? activePhoto.titleHi
                    : activePhoto.title}
                </p>
                <p className="text-xs text-[#D9A52B] uppercase tracking-wider mt-0.5">
                  {activePhoto.category} • {lightbox + 1} / {filtered.length}
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
