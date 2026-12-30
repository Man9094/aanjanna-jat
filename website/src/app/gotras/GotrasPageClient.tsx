"use client";

import React, { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Compass, BookOpen, ShieldCheck, X, ArrowRight } from "lucide-react";
import Link from "next/link";
import PageHero from "@/components/shared/PageHero";
import { anjanaChaudharyGotras, type GotraItem } from "@/data/gotras";
import { useLanguage } from "@/context/LanguageContext";

export default function GotrasPageClient() {
  const { language } = useLanguage();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedInitial, setSelectedInitial] = useState<string>("ALL");
  const [activeGotra, setActiveGotra] = useState<GotraItem | null>(null);

  // Extract unique Hindi starting letters for fast-jump filter
  const initialLetters = useMemo(() => {
    const letters = new Set<string>();
    anjanaChaudharyGotras.forEach((g) => {
      const firstChar = g.hi.trim().charAt(0);
      if (firstChar) letters.add(firstChar);
    });
    return Array.from(letters).sort((a, b) => a.localeCompare(b, "hi"));
  }, []);

  // Filtered gotras list
  const filteredGotras = useMemo(() => {
    return anjanaChaudharyGotras.filter((g) => {
      // 1. Initial letter filter
      if (selectedInitial !== "ALL") {
        if (!g.hi.startsWith(selectedInitial)) return false;
      }

      // 2. Search query filter (matches Hindi, Gujarati, English, or ID)
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase().trim();
      return (
        g.hi.toLowerCase().includes(q) ||
        g.gu.toLowerCase().includes(q) ||
        g.en.toLowerCase().includes(q) ||
        g.id.toLowerCase().includes(q)
      );
    });
  }, [searchQuery, selectedInitial]);

  const totalCount = anjanaChaudharyGotras.length;

  return (
    <div className="min-h-screen bg-[#FFF9EC] text-[#29211D]">
      {/* Page Hero */}
      <PageHero
        title={language === "gu" ? "ગોત્ર ડિરેક્ટરી" : language === "hi" ? "गोत्र निर्देशिका" : "Gotra Directory"}
        subtitle={
          language === "gu"
            ? `આંજણા ચૌધરી સમાજના તમામ ${totalCount} પરંપરાગત અને પ્રમાણિત ગોત્રોનો અધિકૃત સંગ્રહ`
            : language === "hi"
            ? `आँजणा चौधरी समाज के सभी ${totalCount} पारंपरिक एवं प्रामाणिक गोत्रों का आधिकारिक डिजिटल संग्रह`
            : `Comprehensive digital registry of all ${totalCount} verified traditional Gotras of Anjana Chaudhary Samaj`
        }
        breadcrumbs={[
          { label: language === "gu" ? "ગોત્ર ડિરેક્ટરી" : language === "hi" ? "गोत्र निर्देशिका" : "Gotra Directory", href: "/gotras" },
        ]}
      />

      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        {/* Top Control Bar: Search + Stats */}
        <div className="bg-white rounded-2xl border-2 border-[#D9A52B]/40 shadow-md p-6 mb-8">
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
            {/* Search Input */}
            <div className="relative w-full md:w-96">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#8F1F0B]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  language === "gu"
                    ? "ગોત્ર શોધો (હિન્દી, ગુજરાતી, અંગ્રેજી)..."
                    : language === "hi"
                    ? "गोत्र खोजें (हिंदी, गुजराती, अंग्रेजी)..."
                    : "Search Gotra (Hindi, Gujarati, English)..."
                }
                className="w-full pl-12 pr-10 py-3 bg-[#FFF9EC]/60 border-2 border-[#D9A52B]/60 rounded-xl focus:outline-none focus:border-[#B52A12] text-[#29211D] font-medium placeholder-[#5C4E46]/60 transition-colors"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#5C4E46] hover:text-[#B52A12]"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Live Count Pill */}
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-2 bg-[#8F1F0B] text-[#FFF9EC] px-4 py-2 rounded-full text-sm font-bold border border-[#D9A52B] shadow-sm">
                <ShieldCheck className="w-4 h-4 text-[#E5B84B]" />
                {filteredGotras.length === totalCount
                  ? `${totalCount} ${language === "gu" ? "કુલ ગોત્ર" : language === "hi" ? "कुल गोत्र" : "Total Gotras"}`
                  : `${filteredGotras.length} / ${totalCount} ${language === "gu" ? "ગોત્ર" : language === "hi" ? "गोत्र" : "Gotras"}`}
              </span>
              <Link
                href="/membership"
                className="hidden sm:inline-flex items-center gap-2 bg-[#B52A12] hover:bg-[#8F1F0B] text-white px-4 py-2 rounded-full text-sm font-bold transition-colors shadow-sm"
              >
                <span>{language === "gu" ? "સભ્યપદ મેળવો" : language === "hi" ? "सदस्यता लें" : "Join Membership"}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Alphabet Quick-Jump Filter Tabs */}
          <div className="mt-6 pt-5 border-t border-[#FAF2E0]">
            <div className="flex items-center gap-2 mb-2">
              <Compass className="w-4 h-4 text-[#B52A12]" />
              <span className="text-xs font-bold text-[#8F1F0B] uppercase tracking-wider">
                {language === "gu" ? "અક્ષર મુજબ ફિલ્ટર કરો:" : language === "hi" ? "वर्णमाला अनुसार फिल्टर:" : "Filter by Initial:"}
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto py-1">
              <button
                onClick={() => setSelectedInitial("ALL")}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                  selectedInitial === "ALL"
                    ? "bg-[#B52A12] text-white shadow-sm"
                    : "bg-[#FFF9EC] text-[#5C4E46] hover:bg-[#FAF2E0] border border-[#D9A52B]/40"
                }`}
              >
                {language === "gu" ? "બધા" : language === "hi" ? "सभी" : "ALL"}
              </button>
              {initialLetters.map((char) => (
                <button
                  key={char}
                  onClick={() => setSelectedInitial(char)}
                  className={`w-8 h-8 rounded-lg text-sm font-bold flex items-center justify-center transition-all ${
                    selectedInitial === char
                      ? "bg-[#B52A12] text-white shadow-sm scale-105"
                      : "bg-[#FFF9EC] text-[#29211D] hover:bg-[#FAF2E0] border border-[#D9A52B]/40"
                  }`}
                >
                  {char}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Gotras Grid */}
        {filteredGotras.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3.5">
            {filteredGotras.map((gotra, idx) => (
              <motion.div
                key={gotra.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, delay: Math.min(idx * 0.015, 0.4) }}
                onClick={() => setActiveGotra(gotra)}
                className="bg-white rounded-xl border border-[#D9A52B]/50 hover:border-[#B52A12] hover:shadow-lg p-3.5 cursor-pointer transition-all duration-200 group relative flex flex-col justify-between"
              >
                <div className="flex justify-between items-start mb-1.5">
                  <span className="text-[11px] font-bold text-[#8F1F0B]/70 bg-[#FFF9EC] px-1.5 py-0.5 rounded border border-[#D9A52B]/30">
                    #{String(anjanaChaudharyGotras.indexOf(gotra) + 1).padStart(3, "0")}
                  </span>
                  <span className="text-[12px] font-bold text-[#D9A52B] group-hover:text-[#B52A12] transition-colors">
                    {gotra.gu}
                  </span>
                </div>
                <div>
                  <div className="text-xl font-extrabold text-[#B52A12] group-hover:text-[#8F1F0B] transition-colors leading-snug">
                    {gotra.hi}
                  </div>
                  <div className="text-xs font-semibold text-[#5C4E46] tracking-wider uppercase mt-0.5">
                    {gotra.en}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-2xl border-2 border-dashed border-[#D9A52B] p-12 text-center my-8">
            <BookOpen className="w-12 h-12 text-[#B52A12] mx-auto mb-3 opacity-60" />
            <h3 className="text-xl font-bold text-[#29211D] mb-1">
              {language === "gu" ? "કોઈ ગોત્ર મળ્યું નથી" : language === "hi" ? "कोई गोत्र नहीं मिला" : "No Gotra Found"}
            </h3>
            <p className="text-[#5C4E46] text-sm mb-4">
              {language === "gu"
                ? `"${searchQuery}" માટે કોઈ પરિણામ મળ્યું નથી.`
                : language === "hi"
                ? `"${searchQuery}" के लिए कोई परिणाम नहीं मिला।`
                : `No results matching "${searchQuery}".`}
            </p>
            <button
              onClick={() => {
                setSearchQuery("");
                setSelectedInitial("ALL");
              }}
              className="bg-[#B52A12] text-white px-5 py-2 rounded-xl text-sm font-bold"
            >
              {language === "gu" ? "ફિલ્ટર રીસેટ કરો" : language === "hi" ? "फिल्टर रीसेट करें" : "Reset Filter"}
            </button>
          </div>
        )}

        {/* Bottom Community Banner */}
        <div className="mt-14 bg-gradient-to-r from-[#8F1F0B] via-[#B52A12] to-[#E66A16] rounded-2xl p-8 text-white border-2 border-[#D9A52B] shadow-xl flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <span className="inline-block bg-[#FFF9EC]/20 text-[#FFF9EC] text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider mb-2 border border-[#FFF9EC]/30">
              {language === "gu" ? "અખંડ સમાજ એકતા" : language === "hi" ? "अखंड सामाजिक एकता" : "Unbroken Community Solidarity"}
            </span>
            <h3 className="text-2xl md:text-3xl font-extrabold text-[#FFF9EC] mb-2">
              {language === "gu"
                ? "સાથે છીએ તો શક્તિ છે, સંગઠન છે તો સમૃદ્ધિ છે"
                : language === "hi"
                ? "साथ हैं तो शक्ति हैं, संगठन है तो समृद्धि है"
                : "United in Strength, Organized for Prosperity"}
            </h3>
            <p className="text-[#FFF9EC]/90 text-sm max-w-2xl">
              {language === "gu"
                ? `આંજણા ચૌધરી સમાજના તમામ ${totalCount} ગોત્રોની ઐતિહાસિક ઓળખને ડિજિટલ મંચ પર સન્માનપૂર્વક સંરક્ષિત કરવામાં આવી છે.`
                : language === "hi"
                ? `आँजणा चौधरी समाज के सभी ${totalCount} गोत्रों की ऐतिहासिक पहचान को इस डिजिटल मंच पर ससम्मान संरक्षित किया गया है।`
                : `The historic identity and heritage of all ${totalCount} traditional Gotras of Anjana Samaj is authentically preserved on this portal.`}
            </p>
          </div>
          <Link
            href="/membership"
            className="flex-shrink-0 bg-[#FFF9EC] hover:bg-white text-[#B52A12] px-6 py-3.5 rounded-xl font-bold text-base shadow-lg transition-all hover:scale-105 flex items-center gap-2"
          >
            <span>{language === "gu" ? "સભ્યપદ નોંધણી કરો" : language === "hi" ? "सदस्यता पंजीकरण करें" : "Register Membership"}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* Gotra Detail Modal */}
      <AnimatePresence>
        {activeGotra && (
          <div className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl border-2 border-[#D9A52B] shadow-2xl max-w-md w-full p-6 relative overflow-hidden"
            >
              {/* Close Button */}
              <button
                onClick={() => setActiveGotra(null)}
                className="absolute top-4 right-4 p-1.5 text-[#5C4E46] hover:text-[#B52A12] rounded-full hover:bg-[#FAF2E0] transition-colors"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="text-xs font-bold text-[#8F1F0B] bg-[#FFF9EC] px-2.5 py-1 rounded-full border border-[#D9A52B]/40 w-fit mb-3">
                {language === "gu" ? "પ્રમાણિત ગોત્ર વિગતો" : language === "hi" ? "प्रमाणित गोत्र विवरण" : "Verified Gotra Record"}
              </div>

              <div className="border-b border-[#FAF2E0] pb-4 mb-4">
                <div className="text-3xl font-extrabold text-[#B52A12]">{activeGotra.hi}</div>
                <div className="text-lg font-bold text-[#D9A52B] mt-0.5">{activeGotra.gu}</div>
                <div className="text-sm font-semibold text-[#5C4E46] uppercase tracking-wider">{activeGotra.en}</div>
              </div>

              <div className="space-y-2.5 text-sm text-[#4A3E38] mb-6">
                <div className="flex justify-between py-1.5 border-b border-[#FAF2E0]">
                  <span className="font-semibold text-[#8F1F0B]">
                    {language === "gu" ? "ગોત્ર ક્રમાંક:" : language === "hi" ? "गोत्र क्रमांक:" : "Registry Index:"}
                  </span>
                  <span className="font-bold text-[#29211D]">
                    #{String(anjanaChaudharyGotras.indexOf(activeGotra) + 1).padStart(3, "0")} / {totalCount}
                  </span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-[#FAF2E0]">
                  <span className="font-semibold text-[#8F1F0B]">
                    {language === "gu" ? "સમુદાય:" : language === "hi" ? "समुदाय:" : "Community:"}
                  </span>
                  <span className="font-bold text-[#29211D]">
                    {language === "gu" ? "આંજણા ચૌધરી જાટ સમાજ" : language === "hi" ? "आँजणा चौधरी जाट समाज" : "Anjana Chaudhari Samaj"}
                  </span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-[#FAF2E0]">
                  <span className="font-semibold text-[#8F1F0B]">
                    {language === "gu" ? "વિસ્તાર:" : language === "hi" ? "विस्तार:" : "Regions:"}
                  </span>
                  <span className="font-bold text-[#29211D]">
                    {language === "gu" ? "ગુજરાત • રાજસ્થાન • મ.પ્ર." : language === "hi" ? "गुजरात • राजस्थान • म.प्र." : "Gujarat • Rajasthan • MP"}
                  </span>
                </div>
              </div>

              <div className="flex gap-3">
                <Link
                  href={`/membership?gotra=${encodeURIComponent(activeGotra.hi)}`}
                  className="flex-1 bg-[#B52A12] hover:bg-[#8F1F0B] text-white py-2.5 px-4 rounded-xl font-bold text-center text-sm transition-colors shadow-sm"
                >
                  {language === "gu" ? "આ ગોત્ર સાથે સભ્ય બનો" : language === "hi" ? "इस गोत्र से सदस्यता लें" : "Apply with this Gotra"}
                </Link>
                <button
                  onClick={() => setActiveGotra(null)}
                  className="bg-[#FFF9EC] hover:bg-[#FAF2E0] text-[#5C4E46] py-2.5 px-4 rounded-xl font-bold text-sm border border-[#D9A52B]/40 transition-colors"
                >
                  {language === "gu" ? "બંધ કરો" : language === "hi" ? "बंद करें" : "Close"}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
