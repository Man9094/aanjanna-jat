"use client";

import React, { useState, useMemo, useEffect } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  MapPin,
  Search,
  Building2,
  Compass,
  Layers,
  CheckCircle2,
  ChevronRight,
  X,
  Award,
  Loader2,
} from "lucide-react";
import SectionHeading from "@/components/shared/SectionHeading";
import { aanjanaVillagesData, type VillageData } from "@/data/villages";
import { DirectoryService, type DirectoryLocation } from "@/services/directory.service";
import { useLanguage } from "@/context/LanguageContext";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

function groupLocations(locations: DirectoryLocation[]): VillageData[] {
  const map = new Map<string, VillageData>();
  for (const loc of locations) {
    const key = `${loc.stateKey}|${loc.districtEn.toLowerCase()}|${loc.talukaEn.toLowerCase()}`;
    const existing = map.get(key);
    if (existing) {
      if (!existing.villagesEn.includes(loc.villageEn)) {
        existing.villagesEn.push(loc.villageEn);
        existing.villagesHi.push(loc.villageHi || loc.villageEn);
        existing.villagesGu.push(loc.villageGu || loc.villageHi || loc.villageEn);
      }
      if (!existing.famousHub && loc.famousHub) {
        existing.famousHub = loc.famousHub;
      }
    } else {
      map.set(key, {
        id: key,
        stateKey: loc.stateKey,
        stateNameEn: loc.stateNameEn,
        stateNameHi: loc.stateNameHi,
        stateNameGu: loc.stateNameGu || loc.stateNameHi,
        districtEn: loc.districtEn,
        districtHi: loc.districtHi,
        districtGu: loc.districtGu || loc.districtHi,
        talukaEn: loc.talukaEn,
        talukaHi: loc.talukaHi,
        talukaGu: loc.talukaGu || loc.talukaHi,
        villagesEn: [loc.villageEn],
        villagesHi: [loc.villageHi || loc.villageEn],
        villagesGu: [loc.villageGu || loc.villageHi || loc.villageEn],
        famousHub: loc.famousHub || undefined,
      });
    }
  }
  return Array.from(map.values());
}

export default function VillageDirectorySection() {
  const { language, t } = useLanguage();
  const shouldReduceMotion = useReducedMotion();
  const [selectedState, setSelectedState] = useState<"all" | "gujarat" | "mp" | "rajasthan">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeModalData, setActiveModalData] = useState<VillageData | null>(null);
  const [villageRecords, setVillageRecords] = useState<VillageData[]>(aanjanaVillagesData);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    DirectoryService.getActiveVillages()
      .then((locations) => {
        if (active && Array.isArray(locations) && locations.length > 0) {
          setVillageRecords(groupLocations(locations));
        }
      })
      .catch(() => {
        // Retain static fallback cleanly without showing raw errors
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filteredData = useMemo(() => {
    return villageRecords.filter((item) => {
      const stateMatch = selectedState === "all" || item.stateKey === selectedState;
      if (!searchQuery.trim()) return stateMatch;
      const q = searchQuery.toLowerCase().trim();

      const inState =
        item.stateNameEn.toLowerCase().includes(q) ||
        item.stateNameHi.includes(q) ||
        item.stateNameGu.includes(q);
      const inDistrict =
        item.districtEn.toLowerCase().includes(q) ||
        item.districtHi.includes(q) ||
        item.districtGu.includes(q);
      const inTaluka =
        item.talukaEn.toLowerCase().includes(q) ||
        item.talukaHi.includes(q) ||
        item.talukaGu.includes(q);
      const inVillages =
        item.villagesEn.some((v) => v.toLowerCase().includes(q)) ||
        item.villagesHi.some((v) => v.includes(q)) ||
        item.villagesGu.some((v) => v.includes(q));

      return stateMatch && (inState || inDistrict || inTaluka || inVillages);
    });
  }, [villageRecords, selectedState, searchQuery]);

  const directoryTotals = useMemo(() => {
    const states = new Set(villageRecords.map((item) => item.stateKey));
    const districts = new Set(
      villageRecords.map((item) => `${item.stateKey}-${item.districtEn}`)
    );
    const talukas = new Set(
      villageRecords.map((item) => `${item.stateKey}-${item.districtEn}-${item.talukaEn}`)
    );
    const villages = new Set(villageRecords.flatMap((item) => item.villagesEn));
    return {
      states: states.size,
      districts: districts.size,
      talukas: talukas.size,
      villages: villages.size,
    };
  }, [villageRecords]);

  const getStateName = (item: VillageData) =>
    language === "hi" ? item.stateNameHi : language === "gu" ? item.stateNameGu : item.stateNameEn;

  const getDistrictName = (item: VillageData) =>
    language === "hi" ? item.districtHi : language === "gu" ? item.districtGu : item.districtEn;

  const getTalukaName = (item: VillageData) =>
    language === "hi" ? item.talukaHi : language === "gu" ? item.talukaGu : item.talukaEn;

  const getVillageName = (item: VillageData, index: number) => {
    if (language === "hi") return item.villagesHi[index] || item.villagesEn[index];
    if (language === "gu") return item.villagesGu[index] || item.villagesEn[index];
    return item.villagesEn[index];
  };

  return (
    <section
      className="py-20 md:py-24 bg-[#FFF9EC] text-[#29211D] border-t border-[#D9A52B]/25 relative overflow-hidden"
      id="villages"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
        <SectionHeading title={t("villageDirHeading")} subtitle={t("villageDirSub")} />

        {/* Dynamic Stats Banner (Only rendered when genuine records exist) */}
        {villageRecords.length > 0 && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
            {[
              { label: t("statStatesLabel"), value: `${directoryTotals.states}`, icon: Compass },
              { label: t("statDistrictsLabel"), value: `${directoryTotals.districts}`, icon: MapPin },
              { label: t("statTalukasLabel"), value: `${directoryTotals.talukas}`, icon: Building2 },
              { label: t("statVillagesLabel"), value: `${directoryTotals.villages}`, icon: Layers },
            ].map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.45, delay: i * 0.06, ease: EASE }}
                className="p-5 rounded-2xl bg-white border border-[#D9A52B]/35 shadow-2xs flex items-center gap-4"
              >
                <div className="w-11 h-11 shrink-0 rounded-xl bg-[#FAF2E0] border border-[#D9A52B]/45 flex items-center justify-center text-[#B52A12]">
                  <stat.icon size={20} aria-hidden="true" />
                </div>
                <div>
                  <p className="text-xl font-bold text-[#B52A12] tabular-nums">{stat.value}</p>
                  <p className="text-xs font-semibold text-[#5C4E46]">{stat.label}</p>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {/* Filter Controls Bar */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-10 p-2.5 rounded-2xl bg-[#FAF2E0] border border-[#D9A52B]/35">
          <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
            {(
              [
                { key: "all", label: t("filterAllStates") },
                { key: "gujarat", label: t("stateGujarat") },
                { key: "mp", label: t("stateMP") },
                { key: "rajasthan", label: t("stateRajasthan") },
              ] as const
            ).map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setSelectedState(tab.key)}
                className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                  selectedState === tab.key
                    ? "bg-[#B52A12] text-white shadow-2xs border border-[#D9A52B]/70"
                    : "bg-white text-[#29211D] border border-[#D9A52B]/30 hover:bg-[#FFF9EC]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-72">
            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#5C4E46]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t("searchPlaceholder")}
              className="w-full pl-10 pr-9 py-2 rounded-xl bg-white border border-[#D9A52B]/45 text-[#29211D] placeholder:text-[#5C4E46]/60 focus:outline-none focus:border-[#B52A12] text-xs font-sans"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5C4E46] hover:text-[#29211D] cursor-pointer"
                aria-label="Clear search"
              >
                <X size={14} />
              </button>
            )}
          </div>
        </div>

        {/* Directory Grid */}
        {loading ? (
          <div className="py-14 bg-white rounded-2xl border border-[#D9A52B]/30 flex flex-col items-center justify-center">
            <Loader2 size={24} className="animate-spin text-[#B52A12]" />
            <p className="mt-2.5 text-xs font-medium text-[#5C4E46]">
              {language === "hi"
                ? "ग्राम निर्देशिका लोड हो रही है..."
                : language === "gu"
                ? "ગામ નિર્દેશિકા લોડ થઈ રહી છે..."
                : "Loading directory..."}
            </p>
          </div>
        ) : filteredData.length === 0 ? (
          <div className="text-center py-14 bg-white rounded-2xl border border-dashed border-[#D9A52B]/45 space-y-2.5">
            <MapPin size={32} className="mx-auto text-[#B52A12]/50" />
            <h3 className="text-base font-bold text-[#29211D] font-devanagari">
              {t("noVillagesFound")}
            </h3>
            {(selectedState !== "all" || searchQuery) && (
              <button
                type="button"
                onClick={() => {
                  setSelectedState("all");
                  setSearchQuery("");
                }}
                className="mt-1 text-xs font-semibold text-[#B52A12] hover:underline cursor-pointer"
              >
                {t("resetFilters")}
              </button>
            )}
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredData.map((item, index) => (
              <motion.article
                key={item.id}
                initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-30px" }}
                transition={{ duration: 0.45, delay: index * 0.05, ease: EASE }}
                className="rounded-2xl bg-white border border-[#D9A52B]/35 hover:border-[#B52A12]/60 hover:shadow-md transition-[border-color,box-shadow] p-6 flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="px-3 py-1 rounded-full bg-[#FAF2E0] border border-[#D9A52B]/40 text-[#B52A12] text-[11px] font-semibold">
                      {getStateName(item)}
                    </span>
                    <span className="text-[11px] font-medium text-[#5C4E46] flex items-center gap-1">
                      <MapPin size={12} className="text-[#B52A12]" />
                      {item.districtEn}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-[#29211D] group-hover:text-[#B52A12] transition-colors">
                    {getDistrictName(item)}
                  </h3>
                  <p className="text-xs text-[#5C4E46] font-medium mb-4">
                    {t("tehsilLabel")}:{" "}
                    <span className="text-[#29211D] font-bold">{getTalukaName(item)}</span>
                  </p>

                  {item.famousHub && (
                    <div className="mb-4 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#FAF2E0] border border-[#D9A52B]/45 text-[#B52A12] text-xs font-semibold">
                      <Award size={13} />
                      {item.famousHub}
                    </div>
                  )}

                  <div className="space-y-2 mb-6">
                    <p className="text-xs font-bold text-[#29211D] flex items-center justify-between">
                      <span>{t("villageListTitle")}</span>
                      <span className="text-[11px] text-[#B52A12] font-bold tabular-nums">
                        {item.villagesEn.length}
                      </span>
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {item.villagesEn.slice(0, 6).map((_, vIdx) => (
                        <span
                          key={vIdx}
                          className="px-2.5 py-1 rounded-lg bg-[#FAF2E0] border border-[#D9A52B]/30 text-[11px] text-[#29211D]"
                        >
                          {getVillageName(item, vIdx)}
                        </span>
                      ))}
                      {item.villagesEn.length > 6 && (
                        <span className="px-2 py-1 rounded-lg bg-white border border-[#D9A52B]/40 text-[10px] text-[#5C4E46] font-bold">
                          +{item.villagesEn.length - 6}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setActiveModalData(item)}
                  className="w-full py-2.5 rounded-xl bg-[#FAF2E0] group-hover:bg-[#B52A12] group-hover:text-white border border-[#D9A52B]/40 group-hover:border-[#B52A12] text-xs font-semibold text-[#29211D] transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>{t("viewVillageDetails")}</span>
                  <ChevronRight size={15} />
                </button>
              </motion.article>
            ))}
          </div>
        )}
      </div>

      {/* Modal Detail Dialog */}
      <AnimatePresence>
        {activeModalData && (
          <div
            className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-[#29211D]/80"
            onClick={() => setActiveModalData(null)}
            role="dialog"
            aria-modal="true"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white border-2 border-[#D9A52B] rounded-3xl p-6 md:p-8 max-w-xl w-full shadow-2xl relative max-h-[90vh] overflow-y-auto"
            >
              <button
                type="button"
                onClick={() => setActiveModalData(null)}
                className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#FAF2E0] border border-[#D9A52B]/40 flex items-center justify-center text-[#29211D] hover:bg-[#B52A12] hover:text-white transition-colors cursor-pointer"
                aria-label="Close"
              >
                <X size={16} />
              </button>

              <div className="space-y-4">
                <span className="px-3 py-1 rounded-full bg-[#FAF2E0] border border-[#D9A52B]/40 text-[#B52A12] text-xs font-semibold">
                  {getStateName(activeModalData)}
                </span>

                <div>
                  <h3 className="text-2xl font-bold text-[#29211D]">
                    {getDistrictName(activeModalData)}
                  </h3>
                  <p className="text-sm text-[#B52A12] font-semibold mt-1">
                    {t("tehsilLabel")}: {getTalukaName(activeModalData)}
                  </p>
                </div>

                {activeModalData.famousHub && (
                  <div className="p-3 rounded-xl bg-[#FAF2E0] border border-[#D9A52B]/50 text-[#B52A12] text-xs font-semibold flex items-center gap-2">
                    <Award size={16} />
                    {activeModalData.famousHub}
                  </div>
                )}

                <div className="border-t border-[#D9A52B]/30 pt-4">
                  <h4 className="text-sm font-bold text-[#29211D] mb-3">
                    {t("villageListTitle")} ({activeModalData.villagesEn.length})
                  </h4>
                  <div className="grid grid-cols-2 gap-2">
                    {activeModalData.villagesEn.map((_, idx) => (
                      <div
                        key={idx}
                        className="p-2.5 rounded-xl bg-[#FAF2E0] border border-[#D9A52B]/30 text-xs flex items-center gap-2"
                      >
                        <CheckCircle2 size={14} className="text-[#B52A12] shrink-0" />
                        <p className="font-semibold text-[#29211D]">
                          {getVillageName(activeModalData, idx)}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-4 flex justify-end">
                  <button
                    type="button"
                    onClick={() => setActiveModalData(null)}
                    className="px-6 py-2.5 rounded-xl bg-[#B52A12] text-white text-xs font-semibold hover:bg-[#8F1F0B] border border-[#D9A52B]/80 transition-colors cursor-pointer"
                  >
                    {t("closeBtn")}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
