"use client";

import Link from "next/link";
import { Home, Compass } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

export default function NotFound() {
  const { t } = useLanguage();

  return (
    <div className="min-h-[70vh] flex items-center justify-center bg-[#FFF9EC] px-4 py-16 text-[#29211D]">
      <div className="max-w-md w-full text-center space-y-6">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-[#FAF2E0] border border-[#D9A52B]/40 shadow-sm text-[#B52A12]">
          <Compass className="w-10 h-10 animate-spin-slow" />
        </div>

        <div className="space-y-2">
          <p className="text-xs sm:text-sm font-bold uppercase tracking-widest text-[#E66A16]">
            404 • Error
          </p>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-[#29211D] font-display">
            {t("notFoundTitle")}
          </h1>
          <p className="text-sm sm:text-base text-[#5C4E46] leading-relaxed">
            {t("notFoundDesc")}
          </p>
        </div>

        <div className="pt-2 flex justify-center">
          <Link
            href="/"
            className="inline-flex items-center gap-2 bg-[#B52A12] text-white px-6 py-3 rounded-full font-bold border border-[#D9A52B] shadow-sm hover:bg-[#8F1F0B] transition-all text-sm cursor-pointer"
          >
            <Home className="w-4 h-4 text-[#D9A52B]" />
            {t("btnBackHome")}
          </Link>
        </div>
      </div>
    </div>
  );
}
