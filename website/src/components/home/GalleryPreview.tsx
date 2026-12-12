"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Images } from "lucide-react";
import SectionHeading from "@/components/shared/SectionHeading";
import { GalleryService, type GalleryImageItem } from "@/services/gallery.service";
import { useLanguage } from "@/context/LanguageContext";

export default function GalleryPreview() {
  const { language, t } = useLanguage();
  const [images, setImages] = useState<GalleryImageItem[]>([]);

  useEffect(() => {
    GalleryService.getPublic()
      .then((res) => {
        if (res?.images && res.images.length > 0) {
          setImages(res.images.slice(0, 4));
        }
      })
      .catch(() => {
        // Keep placeholder fallback if backend is offline
      });
  }, []);

  return (
    <section className="py-20 bg-[#FAF2E0] border-t border-[#D9A52B]/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <SectionHeading
          title={t("galleryHeading")}
          subtitle={t("gallerySub")}
        />

        {images.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#D9A52B]/50 bg-white px-6 py-14 text-center max-w-2xl mx-auto shadow-xs">
            <div className="w-12 h-12 rounded-xl bg-[#FAF2E0] border border-[#D9A52B]/50 flex items-center justify-center mx-auto mb-4 text-[#B52A12]">
              <Images size={24} />
            </div>
            <p className="text-sm text-[#5C4E46] leading-relaxed">
              {t("galleryPlaceholder")}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {images.map((img) => (
              <Link
                key={img.id}
                href="/gallery"
                className="group relative aspect-[4/3] rounded-2xl overflow-hidden border border-[#D9A52B]/50 bg-white shadow-xs"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={img.src}
                  alt={img.alt || img.title}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent flex items-end p-4">
                  <div>
                    <p className="text-white text-sm font-bold line-clamp-1">
                      {language === "hi" && img.titleHi
                        ? img.titleHi
                        : img.title}
                    </p>
                    <p className="text-[11px] text-[#D9A52B] uppercase font-semibold">
                      {img.category}
                    </p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}

        <div className="text-center mt-12">
          <Link
            href="/gallery"
            className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-white border border-[#D9A52B] text-[#B52A12] font-bold text-sm hover:bg-[#B52A12] hover:text-white transition-all shadow-xs group"
          >
            {t("btnAllGallery")}
            <ArrowRight
              size={16}
              className="group-hover:translate-x-1 transition-transform"
            />
          </Link>
        </div>
      </div>
    </section>
  );
}
