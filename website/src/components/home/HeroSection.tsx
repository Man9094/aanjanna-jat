"use client";

import { useSyncExternalStore } from "react";
import { motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import Image from "next/image";
import { CreditCard, Compass, BookOpen } from "lucide-react";
import { anjanaChaudharyGotras } from "@/data/gotras";
import { useLanguage } from "@/context/LanguageContext";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const emptySubscribe = () => () => {};

export default function HeroSection() {
  const prefersReducedMotion = useReducedMotion();
  const isHydrated = useSyncExternalStore(emptySubscribe, () => true, () => false);
  const shouldReduceMotion = isHydrated && Boolean(prefersReducedMotion);
  const { language, t } = useLanguage();

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.08,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 12 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.55,
        ease: EASE,
      },
    },
  };

  // Divide all Anjana Chaudhary Samaj Gotras (233 entries) across 6 vertical ambient columns
  const colCount = 6;
  const colSize = Math.ceil(anjanaChaudharyGotras.length / colCount);
  const columns = Array.from({ length: colCount }, (_, colIndex) => {
    const slice = anjanaChaudharyGotras.slice(colIndex * colSize, (colIndex + 1) * colSize);
    const padded =
      slice.length < colSize
        ? [...slice, ...anjanaChaudharyGotras.slice(0, colSize - slice.length)]
        : slice;
    return [...padded, ...padded];
  });

  const columnSpeeds = [36, 48, 30, 44, 34, 52];

  const columnConfigs = [
    { classes: "block opacity-[0.20]" },
    { classes: "block opacity-[0.18]" },
    { classes: "hidden sm:block sm:opacity-[0.16]" },
    { classes: "hidden sm:block sm:opacity-[0.16]" },
    { classes: "hidden lg:block lg:opacity-[0.19]" },
    { classes: "hidden lg:block lg:opacity-[0.22]" },
  ];

  return (
    <section className="relative w-full overflow-hidden bg-[#FFF9EC] text-[#29211D] py-16 sm:py-20 md:py-24 border-b border-[#D9A52B]/25 min-h-[560px] flex items-center justify-center">
      {/* LAYER A: AMBIENT GOTRA MARQUEE BACKGROUND */}
      <div
        className="pointer-events-none absolute inset-0 overflow-hidden z-0 select-none"
        aria-hidden="true"
      >
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3 sm:gap-8 h-[250%] w-full max-w-7xl mx-auto px-2 sm:px-4">
          {columns.map((colGotras, colIdx) => {
            const isUp = colIdx % 2 === 0;
            const speed = columnSpeeds[colIdx] || 40;
            const config = columnConfigs[colIdx] || { classes: "block opacity-[0.18]" };
            return (
              <div
                key={`gotra-col-${colIdx}`}
                className={`relative overflow-hidden h-full will-change-transform ${config.classes}`}
              >
                <div
                  className="flex flex-col gap-6"
                  style={{
                    animation: shouldReduceMotion
                      ? "none"
                      : `${isUp ? "marqueeUp" : "marqueeDown"} ${speed}s linear infinite`,
                  }}
                >
                  {colGotras.map((gotra, idx) => {
                    const primaryGotra =
                      language === "gu"
                        ? gotra.gu
                        : language === "en"
                        ? gotra.en
                        : gotra.hi;
                    const secondaryGotra = language === "en" ? gotra.hi : gotra.en;
                    return (
                      <div
                        key={`ambient-${colIdx}-${gotra.id}-${idx}`}
                        className="py-2.5 text-center"
                      >
                        <p className="font-bold text-lg sm:text-xl lg:text-2xl text-[#70291D] tracking-wide leading-tight">
                          {primaryGotra}
                        </p>
                        <p className="font-semibold text-[10px] sm:text-[11px] lg:text-xs text-[#8A3A2C] tracking-wider mt-0.5">
                          {secondaryGotra}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Top and Bottom soft fade masks */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#FFF9EC] via-[#FFF9EC]/80 to-transparent z-1" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#FFF9EC] via-[#FFF9EC]/80 to-transparent z-1" />

      {/* LAYER B: HERO EDITORIAL CONTENT */}
      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 text-center flex flex-col items-center">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,_rgba(255,249,236,0.94)_0%,_rgba(255,249,236,0.80)_48%,_rgba(255,249,236,0.32)_72%,_transparent_92%)] -z-1" />

        <motion.div
          className="flex flex-col items-center"
          variants={containerVariants}
          initial={shouldReduceMotion ? "visible" : "hidden"}
          animate="visible"
        >
          {/* Official Seal Emblem */}
          <motion.div
            variants={itemVariants}
            className="mb-6 relative w-20 h-20 sm:w-24 sm:h-24 rounded-full p-1 bg-white border border-[#D9A52B] shadow-sm overflow-hidden"
          >
            <Image
              src="/logo.png"
              alt={t("brandTitle")}
              fill
              priority
              sizes="96px"
              className="object-contain p-1 rounded-full"
            />
          </motion.div>

          {/* Authoritative Heading */}
          <motion.div variants={itemVariants} className="space-y-2.5 mb-3 w-full">
            <h1 className="text-2xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-[#29211D] tracking-tight leading-tight font-display">
              {t("brandTitle")}
            </h1>
            <p className="text-sm sm:text-lg md:text-xl font-semibold text-[#B52A12] tracking-tight">
              {t("heroMainSubtitle")}
            </p>
          </motion.div>

          {/* Community Values Line */}
          <motion.p
            variants={itemVariants}
            className="text-xs sm:text-sm font-semibold text-[#C2540B] tracking-wide mb-4"
          >
            {t("tagline")}
          </motion.p>

          {/* Core Mission Description */}
          <motion.p
            variants={itemVariants}
            className="text-sm sm:text-base md:text-lg text-[#5C4E46] leading-relaxed max-w-2xl mb-8 font-normal"
          >
            {t("heroMissionDescription")}
          </motion.p>

          {/* Action Links */}
          <motion.div
            variants={itemVariants}
            className="flex flex-wrap items-center justify-center gap-3 sm:gap-4"
          >
            <Link
              href="/membership"
              className="inline-flex items-center gap-2 bg-[#B52A12] text-white px-6 sm:px-7 py-3 rounded-full font-semibold border border-[#D9A52B]/80 shadow-xs hover:bg-[#8F1F0B] hover:shadow-md active:scale-[0.98] transition-[background-color,box-shadow,transform] duration-200 text-xs sm:text-sm cursor-pointer"
            >
              <CreditCard className="w-4 h-4 text-[#E5B84B] shrink-0" />
              <span>{t("btnGetIdBadge")}</span>
            </Link>

            <Link
              href="/gotras"
              className="inline-flex items-center gap-2 bg-white/90 text-[#29211D] px-5 sm:px-6 py-3 rounded-full font-semibold border border-[#D9A52B]/55 shadow-2xs hover:bg-[#FAF2E0] hover:border-[#B52A12]/50 transition-[background-color,border-color] duration-200 text-xs sm:text-sm cursor-pointer"
            >
              <Compass className="w-4 h-4 text-[#B52A12] shrink-0" />
              <span>{t("btnVillageDirectory")}</span>
            </Link>

            <Link
              href="/mission"
              className="inline-flex items-center gap-2 bg-transparent text-[#29211D] px-5 sm:px-6 py-3 rounded-full font-semibold border border-[#29211D]/20 hover:border-[#B52A12] hover:text-[#B52A12] transition-colors duration-200 text-xs sm:text-sm cursor-pointer"
            >
              <BookOpen className="w-4 h-4 text-[#B52A12] shrink-0" />
              <span>{t("btnOurObjectives")}</span>
            </Link>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
