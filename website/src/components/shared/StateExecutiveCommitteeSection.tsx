"use client";

import { useState } from "react";
import Link from "next/link";
import { Award, MapPin, ArrowRight } from "lucide-react";
import SectionHeading from "@/components/shared/SectionHeading";
import Reveal from "@/components/shared/Reveal";
import {
  stateExecutiveCommittees,
  type StateCommitteeKey,
} from "@/data/leaders";
import { useLanguage } from "@/context/LanguageContext";
import { cn } from "@/lib/utils";

interface StateExecutiveCommitteeSectionProps {
  id?: string;
  surface?: "warm" | "ivory";
  showFilterTabs?: boolean;
  showDirectoryLink?: boolean;
}

export default function StateExecutiveCommitteeSection({
  id = "state-executive-committee",
  surface = "warm",
  showFilterTabs = false,
  showDirectoryLink = false,
}: StateExecutiveCommitteeSectionProps) {
  const { t } = useLanguage();
  const [selectedState, setSelectedState] = useState<"all" | StateCommitteeKey>("all");

  const visibleCommittees =
    showFilterTabs && selectedState !== "all"
      ? stateExecutiveCommittees.filter((c) => c.key === selectedState)
      : stateExecutiveCommittees;

  const isSingleSelected = visibleCommittees.length === 1;

  return (
    <section
      id={id}
      className={cn(
        "py-20 md:py-24 text-[#29211D] border-t border-[#D9A52B]/25",
        surface === "warm" ? "bg-[#FAF2E0]" : "bg-[#FFF9EC]"
      )}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <SectionHeading
          title={t("stateCommitteeTitle")}
          subtitle={t("stateCommitteeSubtitle")}
        />

        {showFilterTabs && (
          <div className="flex flex-wrap items-center justify-center gap-2.5 mb-10">
            <button
              type="button"
              onClick={() => setSelectedState("all")}
              aria-pressed={selectedState === "all"}
              className={cn(
                "px-5 py-2 rounded-full text-xs sm:text-sm font-semibold transition-colors duration-200 cursor-pointer",
                selectedState === "all"
                  ? "bg-[#B52A12] text-white border border-[#D9A52B]/80 shadow-xs"
                  : "bg-white text-[#29211D] border border-[#D9A52B]/40 hover:border-[#B52A12] hover:text-[#B52A12]"
              )}
            >
              {t("stateCommitteeAllStates")}
            </button>
            {stateExecutiveCommittees.map((committee) => (
              <button
                key={committee.key}
                type="button"
                onClick={() => setSelectedState(committee.key)}
                aria-pressed={selectedState === committee.key}
                className={cn(
                  "px-5 py-2 rounded-full text-xs sm:text-sm font-semibold transition-colors duration-200 cursor-pointer",
                  selectedState === committee.key
                    ? "bg-[#B52A12] text-white border border-[#D9A52B]/80 shadow-xs"
                    : "bg-white text-[#29211D] border border-[#D9A52B]/40 hover:border-[#B52A12] hover:text-[#B52A12]"
                )}
              >
                {t(committee.shortLabel)}
              </button>
            ))}
          </div>
        )}

        <div
          className={cn(
            "grid gap-6 items-stretch",
            isSingleSelected
              ? "grid-cols-1 max-w-xl mx-auto"
              : "grid-cols-1 md:grid-cols-2 lg:grid-cols-3"
          )}
        >
          {visibleCommittees.map((committee, cIdx) => {
            const president = committee.members.find((m) => m.isPresident);
            const otherMembers = committee.members.filter((m) => !m.isPresident);
            const committeeTitle = t(committee.title);

            return (
              <Reveal
                key={committee.key}
                y={18}
                duration={0.5}
                delay={cIdx * 0.08}
                className="h-full"
                innerClassName="h-full"
              >
                <article className="h-full rounded-2xl bg-white border border-[#D9A52B]/40 shadow-xs hover:border-[#B52A12]/60 hover:shadow-[0_14px_32px_-14px_rgba(41,33,29,0.16)] hover:-translate-y-0.5 transition-[transform,border-color,box-shadow] duration-300 overflow-hidden flex flex-col">
                  {/* Top Institutional Accent Line */}
                  <div className="h-1 w-full bg-gradient-to-r from-[#B52A12] via-[#E66A16] to-[#D9A52B]" />

                  {/* Distinct State Header (Uniform Baseline Across Columns) */}
                  <header className="px-6 py-5 bg-[#FFF9EC] border-b border-[#D9A52B]/30 grid grid-cols-[2.5rem_1fr] items-center gap-3.5 md:min-h-[112px]">
                    <div className="w-10 h-10 rounded-xl bg-white border border-[#D9A52B]/45 flex items-center justify-center text-[#B52A12] shrink-0 shadow-2xs">
                      <MapPin className="w-[18px] h-[18px]" strokeWidth={1.75} aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-base sm:text-lg font-bold text-[#B52A12] leading-snug break-words">
                        {committeeTitle}
                      </h3>
                      <span className="block text-[11px] font-semibold text-[#5C4E46] mt-1 tabular-nums">
                        {committee.members.length} {t("stateCommitteeOfficeBearers")}
                      </span>
                    </div>
                  </header>

                  {/* Committee Roster Body (Shared 2.5rem Icon Rail + Uniform Row Alignment) */}
                  <div className="px-5 sm:px-6 py-5 flex-1 flex flex-col">
                    {/* Prominent President Block */}
                    {president && (
                      <div className="rounded-xl bg-[#FFF9EC] border border-[#D9A52B]/55 border-l-[3px] border-l-[#B52A12] px-4 py-3.5 grid grid-cols-[2.5rem_1fr] items-center gap-3.5 min-h-[86px] mb-4 transition-colors duration-200 hover:bg-[#FAF2E0]/85">
                        <div className="w-10 h-10 rounded-xl bg-[#B52A12] text-white border border-[#D9A52B]/70 flex items-center justify-center shrink-0 shadow-2xs">
                          <Award className="w-[18px] h-[18px]" strokeWidth={1.75} aria-hidden="true" />
                        </div>
                        <div className="min-w-0">
                          <span className="inline-block px-2.5 py-0.5 rounded-full bg-white border border-[#D9A52B]/45 text-[11px] font-bold text-[#B52A12] leading-tight">
                            {t(president.designation)}
                          </span>
                          <p className="text-base sm:text-[17px] font-bold text-[#29211D] leading-snug mt-1.5 break-words">
                            {t(president.name)}
                          </p>
                        </div>
                      </div>
                    )}

                    {/* Other Office Bearers */}
                    {otherMembers.length > 0 && (
                      <ul
                        className="divide-y divide-[#D9A52B]/20"
                        aria-label={committeeTitle}
                      >
                        {otherMembers.map((member, mIdx) => (
                          <li
                            key={member.id}
                            className="py-1.5 first:pt-0 last:pb-0"
                          >
                            <div className="grid grid-cols-[2.5rem_1fr] items-center gap-3.5 border-l-[3px] border-l-transparent px-4 py-2.5 min-h-[60px] rounded-xl transition-colors duration-200 hover:bg-[#FFF9EC]">
                              <span
                                className="w-8 h-8 justify-self-center rounded-lg bg-[#FAF2E0] border border-[#D9A52B]/35 text-[11px] font-bold text-[#A37412] flex items-center justify-center tabular-nums"
                                aria-hidden="true"
                              >
                                {String(mIdx + 2).padStart(2, "0")}
                              </span>
                              <div className="min-w-0">
                                <span className="block text-[11px] sm:text-xs font-semibold text-[#B52A12] leading-tight">
                                  {t(member.designation)}
                                </span>
                                <p className="text-sm sm:text-[15px] font-semibold text-[#29211D] leading-snug mt-1 break-words">
                                  {t(member.name)}
                                </p>
                              </div>
                            </div>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>

        {showDirectoryLink && (
          <div className="text-center mt-10">
            <Link
              href="/community-members"
              className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-[#B52A12] text-white font-semibold text-sm border border-[#D9A52B]/80 shadow-xs hover:bg-[#8F1F0B] hover:shadow-md transition-[background-color,box-shadow] duration-200 group"
            >
              <span>{t("btnAllLeaders")}</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
