"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertCircle, RotateCcw, Home } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const { t } = useLanguage();

  useEffect(() => {
    console.error("Application error boundary triggered:", error);
  }, [error]);

  return (
    <div className="min-h-[70vh] flex items-center justify-center bg-[#FFF9EC] px-4 py-16 text-[#29211D]">
      <div className="max-w-md w-full text-center space-y-6">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-[#FAF2E0] border border-[#D9A52B]/40 shadow-sm text-[#B52A12]">
          <AlertCircle className="w-10 h-10 text-[#B52A12]" />
        </div>

        <div className="space-y-2">
          <p className="text-xs sm:text-sm font-bold uppercase tracking-widest text-[#B52A12]">
            System Error
          </p>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-[#29211D] font-display">
            {t("errorTitle")}
          </h1>
          <p className="text-sm sm:text-base text-[#5C4E46] leading-relaxed">
            {t("errorDesc")}
          </p>
        </div>

        <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
          <button
            onClick={() => reset()}
            className="inline-flex items-center gap-2 bg-[#B52A12] text-white px-6 py-3 rounded-full font-bold border border-[#D9A52B] shadow-sm hover:bg-[#8F1F0B] transition-all text-sm cursor-pointer"
          >
            <RotateCcw className="w-4 h-4 text-[#D9A52B]" />
            {t("btnTryAgain")}
          </button>
          <Link
            href="/"
            className="inline-flex items-center gap-2 bg-[#FAF2E0] text-[#29211D] px-6 py-3 rounded-full font-bold border border-[#D9A52B]/60 shadow-2xs hover:bg-[#F5E8CE] transition-all text-sm cursor-pointer"
          >
            <Home className="w-4 h-4 text-[#B52A12]" />
            {t("btnBackHome")}
          </Link>
        </div>
      </div>
    </div>
  );
}
