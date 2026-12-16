"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import SectionHeading from "@/components/shared/SectionHeading";
import { useLanguage } from "@/context/LanguageContext";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export default function LeaderSpotlight() {
  const { language, t } = useLanguage();
  const shouldReduceMotion = useReducedMotion();

  return (
    <section className="py-20 md:py-24 bg-[#FAF2E0] border-t border-[#D9A52B]/25">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="max-w-4xl mx-auto">
          <SectionHeading title={t("leaderTitle")} />

          <motion.div
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.55, ease: EASE }}
            className="rounded-2xl bg-white border border-[#D9A52B]/40 overflow-hidden shadow-xs hover:shadow-md transition-shadow duration-300 grid grid-cols-1 md:grid-cols-[260px_1fr]"
          >
            {/* Left Emblem Block */}
            <div className="relative py-10 md:py-8 w-full bg-[#FFF9EC] border-b md:border-b-0 md:border-r border-[#D9A52B]/30 flex flex-col items-center justify-center p-6 text-center">
              <div className="w-20 h-20 rounded-full bg-[#B52A12] border-2 border-[#D9A52B] text-white flex items-center justify-center text-3xl font-bold font-devanagari shadow-sm mb-3">
                आ
              </div>
              <h3 className="font-bold text-[#B52A12] text-sm font-devanagari">
                {t("brandTitle")}
              </h3>
              <p className="text-xs text-[#5C4E46] font-medium mt-1">
                {language === "hi"
                  ? "केंद्रीय एवं राज्य कार्यकारिणी"
                  : language === "gu"
                  ? "કેન્દ્રીય અને રાજ્ય કારોબારી"
                  : "Central & State Executive Council"}
              </p>
            </div>

            {/* Right Content Block */}
            <div className="p-7 md:p-9 flex flex-col justify-center space-y-4">
              <div>
                <p className="text-xs font-semibold text-[#B52A12] mb-2">
                  {language === "hi"
                    ? "राजस्थान · गुजरात · मध्य प्रदेश"
                    : language === "gu"
                    ? "રાજસ્થાન · ગુજરાત · મધ્ય પ્રદેશ"
                    : "Rajasthan · Gujarat · Madhya Pradesh"}
                </p>
                <p className="text-[#5C4E46] text-sm leading-relaxed font-sans">
                  {t("leaderDesc")}
                </p>
              </div>

              <div className="pt-1">
                <Link
                  href="/community-members"
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#B52A12] text-white font-semibold text-sm border border-[#D9A52B]/80 shadow-xs hover:bg-[#8F1F0B] hover:shadow-md transition-[background-color,box-shadow] duration-200 group"
                >
                  <span>{t("btnAllLeaders")}</span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
