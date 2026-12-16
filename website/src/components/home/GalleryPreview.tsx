"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { ArrowRight, Images, ZoomIn, X } from "lucide-react";
import SectionHeading from "@/components/shared/SectionHeading";
import { galleryImages, type GalleryImage } from "@/data/gallery";
import { useLanguage } from "@/context/LanguageContext";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export default function GalleryPreview() {
  const { language, t } = useLanguage();
  const shouldReduceMotion = useReducedMotion();
  const [activeImage, setActiveImage] = useState<GalleryImage | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveImage(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const getTitle = (img: GalleryImage) =>
    language === "hi" ? img.titleHi : language === "gu" ? img.titleGu : img.title;

  return (
    <section className="py-20 bg-[#FAF2E0] border-t border-[#D9A52B]/25">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <SectionHeading title={t("galleryHeading")} subtitle={t("gallerySub")} />

        {galleryImages.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#D9A52B]/50 bg-white px-6 py-14 text-center max-w-2xl mx-auto shadow-xs">
            <div className="w-12 h-12 rounded-xl bg-[#FAF2E0] border border-[#D9A52B]/40 flex items-center justify-center mx-auto mb-4 text-[#B52A12]">
              <Images size={24} />
            </div>
            <p className="text-sm text-[#5C4E46] leading-relaxed">
              {t("galleryPlaceholder")}
            </p>
          </div>
        ) : (
          <div
            className={
              galleryImages.length === 1
                ? "max-w-lg mx-auto"
                : "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
            }
          >
            {galleryImages.slice(0, 6).map((img, idx) => (
              <motion.figure
                key={img.id}
                initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-30px" }}
                transition={{ duration: 0.5, delay: idx * 0.06, ease: EASE }}
                onClick={() => setActiveImage(img)}
                className="group rounded-2xl bg-white border border-[#D9A52B]/35 overflow-hidden shadow-xs hover:shadow-md hover:border-[#B52A12]/60 transition-[border-color,box-shadow] duration-200 cursor-pointer"
              >
                <div
                  className="relative w-full bg-[#FFF9EC] overflow-hidden"
                  style={{ aspectRatio: `${img.width} / ${img.height}` }}
                >
                  <Image
                    src={img.src}
                    alt={img.alt}
                    fill
                    loading="lazy"
                    sizes="(max-width: 640px) 100vw, 512px"
                    className="object-contain p-3 transition-transform duration-300 group-hover:scale-[1.02]"
                  />
                  <div className="absolute inset-0 bg-[#29211D]/0 group-hover:bg-[#29211D]/12 transition-colors duration-200 flex items-center justify-center">
                    <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/95 text-[#B52A12] text-xs font-semibold shadow-md opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                      <ZoomIn size={14} />
                      {t("brandKitZoom")}
                    </span>
                  </div>
                </div>
                <figcaption className="px-4 py-3 border-t border-[#D9A52B]/20 flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-[#29211D] truncate">
                    {getTitle(img)}
                  </span>
                  <span className="text-[11px] font-medium text-[#5C4E46] capitalize shrink-0">
                    {img.category}
                  </span>
                </figcaption>
              </motion.figure>
            ))}
          </div>
        )}

        <div className="text-center mt-10">
          <Link
            href="/gallery"
            className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-white border border-[#D9A52B]/70 text-[#B52A12] font-semibold text-sm hover:bg-[#B52A12] hover:text-white transition-colors duration-200 shadow-2xs group"
          >
            <span>{t("btnAllGallery")}</span>
            <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
      </div>

      <AnimatePresence>
        {activeImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[80] bg-[#29211D]/92 flex flex-col items-center justify-center p-4 sm:p-6"
            onClick={() => setActiveImage(null)}
            role="dialog"
            aria-modal="true"
            aria-label={getTitle(activeImage)}
          >
            <div
              className="relative max-w-4xl max-h-[90vh] w-full flex flex-col items-center"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="w-full flex items-center justify-between pb-3 text-white">
                <span className="text-xs sm:text-sm font-semibold text-[#E5B84B]">
                  {getTitle(activeImage)}
                </span>
                <button
                  type="button"
                  onClick={() => setActiveImage(null)}
                  className="p-2 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors cursor-pointer"
                  aria-label="Close preview"
                >
                  <X size={18} />
                </button>
              </div>
              <div className="relative w-full h-[74vh] bg-[#FFF9EC] rounded-2xl overflow-hidden p-3 shadow-2xl border border-[#D9A52B]/60">
                <Image
                  src={activeImage.src}
                  alt={activeImage.alt}
                  fill
                  className="object-contain p-2"
                  sizes="(max-width: 1024px) 100vw, 960px"
                />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
