"use client";

import React from "react";
import Link from "next/link";
import { Wheat, Shield, Users, Flame, Award, ArrowRight } from "lucide-react";
import Reveal from "@/components/shared/Reveal";
import { useLanguage } from "@/context/LanguageContext";

export default function BrandIdentitySection() {
  const { language, t } = useLanguage();

  const brandPillars = [
    {
      id: "krishi",
      Icon: Wheat,
      titleKey: "pillar1Title" as const,
      subKey: "pillar1Sub" as const,
      descKey: "pillar1Desc" as const,
    },
    {
      id: "shaurya",
      Icon: Shield,
      titleKey: "pillar2Title" as const,
      subKey: "pillar2Sub" as const,
      descKey: "pillar2Desc" as const,
    },
    {
      id: "ekta",
      Icon: Users,
      titleKey: "pillar3Title" as const,
      subKey: "pillar3Sub" as const,
      descKey: "pillar3Desc" as const,
    },
    {
      id: "sanskriti",
      Icon: Flame,
      titleKey: "pillar4Title" as const,
      subKey: "pillar4Sub" as const,
      descKey: "pillar4Desc" as const,
    },
    {
      id: "vikas",
      Icon: Award,
      titleKey: "pillar5Title" as const,
      subKey: "pillar5Sub" as const,
      descKey: "pillar5Desc" as const,
    },
  ];

  return (
    <section
      id="core-pillars"
      className="py-18 md:py-24 bg-[#FFF9EC] text-[#29211D] relative overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
        {/* Five Core Pillars */}
        <Reveal y={16} duration={0.55} className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-[#B52A12] font-display tracking-tight">
            {t("brandPillarsHeading")}
          </h2>
          <div className="section-divider my-3.5" />
          <p className="text-sm sm:text-base text-[#5C4E46] leading-relaxed">
            {t("brandPillarsSubheading")}
          </p>
        </Reveal>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5 mb-14">
          {brandPillars.map((pillar, idx) => (
            <Reveal
              key={pillar.id}
              y={20}
              duration={0.52}
              delay={idx * 0.06}
              className="h-full"
              innerClassName="h-full"
            >
              <article className="group relative h-full bg-white rounded-2xl border border-[#D9A52B]/35 p-6 shadow-xs hover:border-[#B52A12]/60 hover:shadow-[0_14px_30px_-14px_rgba(41,33,29,0.16)] hover:-translate-y-1 transition-[transform,border-color,box-shadow] duration-300 flex flex-col items-center text-center">
                {/* Visually Centered Emblem Medallion */}
                <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-[#FAF2E0] border border-[#D9A52B]/45 flex items-center justify-center text-[#B52A12] shadow-2xs transition-[transform,background-color,color,border-color] duration-300 group-hover:bg-[#B52A12] group-hover:text-white group-hover:border-[#B52A12] group-hover:-translate-y-0.5">
                  <pillar.Icon size={24} strokeWidth={1.75} aria-hidden="true" />
                </div>

                <h3 className="text-base font-bold text-[#B52A12] mb-1 font-display">
                  {t(pillar.titleKey)}
                </h3>
                <p className="text-xs font-semibold text-[#A37412] mb-2.5 leading-snug">
                  {t(pillar.subKey)}
                </p>
                <p className="text-xs sm:text-[13px] text-[#5C4E46] leading-relaxed">
                  {t(pillar.descKey)}
                </p>
              </article>
            </Reveal>
          ))}
        </div>

        {/* Dignified Official Motto Banner */}
        <Reveal
          y={16}
          duration={0.55}
          className="max-w-4xl mx-auto"
          innerClassName="rounded-2xl bg-[#B52A12] text-white px-6 py-8 sm:px-10 sm:py-10 text-center border border-[#D9A52B]/80 shadow-md"
        >
          <div className="space-y-3">
            <h3 className="text-lg sm:text-2xl lg:text-[28px] font-bold tracking-tight text-white leading-snug font-display">
              {t("officialMotto")}
            </h3>

            {language !== "en" && (
              <p className="text-xs sm:text-sm tracking-wide text-white/85 font-medium">
                Together We Have Strength, Organization Brings Prosperity
              </p>
            )}

            <div className="pt-2 flex justify-center">
              <Link
                href="/mission"
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-white text-[#B52A12] font-semibold text-xs sm:text-sm border border-[#D9A52B]/60 hover:bg-[#FAF2E0] transition-colors group"
              >
                <span>{t("btnOurObjectives")}</span>
                <ArrowRight size={15} className="group-hover:translate-x-0.5 transition-transform" />
              </Link>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
