"use client";

import { motion, useReducedMotion } from "framer-motion";
import { BookOpen } from "lucide-react";
import PageHero from "@/components/shared/PageHero";
import { useLanguage } from "@/context/LanguageContext";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export default function HistoryPage() {
  const { language } = useLanguage();
  const shouldReduceMotion = useReducedMotion();

  const pageTitle =
    language === "hi" ? "इतिहास" : language === "gu" ? "ઇતિહાસ" : "History";

  return (
    <>
      <PageHero
        title={pageTitle}
        breadcrumbs={[
          {
            label:
              language === "hi"
                ? "परिचय"
                : language === "gu"
                ? "પરિચય"
                : "About",
            href: "/about",
          },
          { label: pageTitle, href: "/history" },
        ]}
      />

      <section className="py-20 md:py-28 bg-[#FFF9EC]">
        <div className="max-w-3xl mx-auto px-4 sm:px-6">
          <motion.div
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45, ease: EASE }}
            className="rounded-2xl bg-white border border-[#D9A52B]/35 px-6 py-12 sm:px-10 sm:py-16 text-center shadow-xs"
          >
            <div className="w-12 h-12 rounded-2xl bg-[#FAF2E0] border border-[#D9A52B]/45 flex items-center justify-center mx-auto mb-5 text-[#B52A12]">
              <BookOpen className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
            </div>

            <h2 className="text-xl sm:text-2xl font-bold text-[#29211D] font-display">
              {language === "hi"
                ? "प्रमाणित इतिहास संकलन प्रक्रिया में"
                : language === "gu"
                ? "પ્રમાણિત ઇતિહાસ સંકલન પ્રક્રિયામાં"
                : "Verified Community History"}
            </h2>

            <div className="w-14 h-[2px] bg-[#D9A52B] mx-auto my-4 rounded-full" />

            <p className="text-sm sm:text-base text-[#5C4E46] leading-relaxed max-w-xl mx-auto">
              {language === "hi"
                ? "आँजणा जाट महासभा का प्रामाणिक एवं सत्यापित इतिहास शीघ्र ही यहाँ प्रकाशित किया जाएगा।"
                : language === "gu"
                ? "આંજણા જાટ મહાસભાનો પ્રામાણિક અને ચકાસાયેલ ઇતિહાસ ટૂંક સમયમાં અહીં પ્રકાશિત કરવામાં આવશે."
                : "Verified historical documentation for the Anjana Jat community will be published here once reviewed and finalized."}
            </p>
          </motion.div>
        </div>
      </section>
    </>
  );
}
