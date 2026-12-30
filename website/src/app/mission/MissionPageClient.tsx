"use client";

import PageHero from "@/components/shared/PageHero";
import MissionSection from "@/components/home/MissionSection";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { WhatsApp, Instagram } from "@/components/shared/BrandIcons";
import { useLanguage } from "@/context/LanguageContext";

export default function MissionPageClient() {
  const { language, t } = useLanguage();

  return (
    <>
      <PageHero
        title={t("missionTitle")}
        subtitle={t("missionSubtitle")}
        breadcrumbs={[{ label: t("navAbout"), href: "/mission" }]}
      />

      {/* Full 8 Key Objectives Grid View */}
      <MissionSection showHeader={false} showViewAllButton={false} layout="grid" />

      {/* Organizational Contact / Support Banner */}
      <section className="py-14 bg-[#B52A12] text-white border-t border-[#D9A52B]">
        <div className="max-w-5xl mx-auto px-6 text-center space-y-6">
          <h2 className="text-2xl md:text-3xl font-bold">
            {language === "hi"
              ? "इन उद्देश्यों को सफल बनाने हेतु महासभा से जुड़ें"
              : language === "gu"
              ? "આ ઉદ્દેશોને સાકાર કરવા માટે મહાસભા સાથે જોડાઓ"
              : "Join Hands with the Mahasabha to Fulfill These Objectives"}
          </h2>
          <p className="text-white/85 max-w-2xl mx-auto text-sm md:text-base">
            {language === "hi"
              ? "शिक्षा, किसान अधिकार, ऐतिहासिक शोध और सामाजिक एकता के लिए हमारे साथ कदम बढ़ाएं।"
              : language === "gu"
              ? "શિક્ષણ, ખેડૂત અધિકાર, ઐતિહાસિક સંશોધન અને સામાજિક એકતા માટે અમારી સાથે આગળ વધો."
              : "Join hands with Anjana Jat Mahasabha to support education, agrarian welfare, authentic heritage preservation, and community harmony."}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4 text-sm text-white/95">
            <Link
              href="/membership"
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#D9A52B] text-[#29211D] font-bold hover:bg-[#E5B84B] transition-colors"
            >
              <span>{t("btnGetIdBadge")}</span>
              <ArrowRight size={15} />
            </Link>
            <a
              href="https://wa.me/918788594494"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/10 border border-white/25 hover:bg-white/20 transition-colors font-semibold"
            >
              <WhatsApp size={16} className="text-[#E5B84B]" />
              <span>WhatsApp</span>
            </a>
            <a
              href="https://www.instagram.com/aanjanajatmahasabha"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/10 border border-white/25 hover:bg-white/20 transition-colors font-semibold"
            >
              <Instagram size={16} className="text-[#E5B84B]" />
              <span>Instagram</span>
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
