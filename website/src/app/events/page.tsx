"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { CalendarDays, Loader2 } from "lucide-react";
import PageHero from "@/components/shared/PageHero";
import EventCard from "@/components/shared/EventCard";
import { EventService, type EventItem } from "@/services/event.service";
import { useLanguage } from "@/context/LanguageContext";

const categories = [
  { key: "all", labelEn: "All Events", labelHi: "सभी कार्यक्रम", labelGu: "બધા કાર્યક્રમો" },
  { key: "conference", labelEn: "Conferences", labelHi: "सम्मेलन", labelGu: "સંમેલન" },
  { key: "cultural", labelEn: "Cultural", labelHi: "सांस्कृतिक", labelGu: "સાંસ્કૃતિક" },
  { key: "sports", labelEn: "Sports", labelHi: "खेलकूद", labelGu: "રમતગમત" },
  { key: "seminar", labelEn: "Seminars", labelHi: "संगोष्ठी", labelGu: "સેમિનાર" },
  { key: "social", labelEn: "Social", labelHi: "सामाजिक", labelGu: "સામાજિક" },
  { key: "meeting", labelEn: "Meetings", labelHi: "बैठकें", labelGu: "બેઠકો" },
];

export default function EventsPage() {
  const { language, t } = useLanguage();
  const [filter, setFilter] = useState("all");
  const [showPast, setShowPast] = useState(false);
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    EventService.getPublishedEvents()
      .then((data) => {
        if (active) setEvents(Array.isArray(data) ? data : []);
      })
      .catch(() => {
        if (active) setEvents([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const upcoming = events.filter((e) => e.isUpcoming);
  const past = events.filter((e) => !e.isUpcoming);

  const filtered = (showPast ? past : upcoming).filter(
    (e) => filter === "all" || e.category === filter
  );

  return (
    <>
      <PageHero
        title={language === "hi" ? "कार्यक्रम एवं सम्मेलन" : language === "gu" ? "કાર્યક્રમો અને સંમેલનો" : "Community Events"}
        titleHi="आँजणा जाट महासभा सामाजिक आयोजन"
        subtitle={
          language === "hi"
            ? "महासभा के सम्मेलनों, बैठकों, युवा खेलकूद एवं सांस्कृतिक आयोजनों की अधिकृत जानकारी।"
            : language === "gu"
            ? "મહાસભાના સંમેલનો, બેઠકો, રમતગમત અને સાંસ્કૃતિક ઉત્સવોની માહિતી."
            : "Join us at community events, conferences, cultural celebrations, and meetings."
        }
        breadcrumbs={[
          { label: language === "hi" ? "कार्यक्रम" : language === "gu" ? "કાર્યક્રમો" : "Events", href: "/events" },
        ]}
      />

      <section className="py-16 md:py-24 bg-[#FFF9EC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          {/* Toggle */}
          <div className="flex items-center justify-center gap-2 mb-8">
            <button
              type="button"
              onClick={() => setShowPast(false)}
              className={`px-6 py-2.5 rounded-full text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                !showPast
                  ? "bg-[#B52A12] text-white border border-[#D9A52B]/80 shadow-xs"
                  : "bg-white border border-[#29211D]/15 text-[#29211D] hover:border-[#B52A12] hover:text-[#B52A12]"
              }`}
            >
              {language === "hi" ? "आगामी कार्यक्रम" : language === "gu" ? "આગામી કાર્યક્રમો" : "Upcoming Events"}
            </button>
            <button
              type="button"
              onClick={() => setShowPast(true)}
              className={`px-6 py-2.5 rounded-full text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                showPast
                  ? "bg-[#B52A12] text-white border border-[#D9A52B]/80 shadow-xs"
                  : "bg-white border border-[#29211D]/15 text-[#29211D] hover:border-[#B52A12] hover:text-[#B52A12]"
              }`}
            >
              {language === "hi" ? "संपन्न कार्यक्रम" : language === "gu" ? "સંપન્ન કાર્યક્રમો" : "Past Events"}
            </button>
          </div>

          {/* Category Filters */}
          <div className="flex flex-wrap items-center justify-center gap-2 mb-10">
            {categories.map((cat) => {
              const label =
                language === "hi" ? cat.labelHi : language === "gu" ? cat.labelGu : cat.labelEn;
              return (
                <button
                  key={cat.key}
                  type="button"
                  onClick={() => setFilter(cat.key)}
                  className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                    filter === cat.key
                      ? "bg-[#FAF2E0] text-[#B52A12] border border-[#D9A52B]"
                      : "bg-white border border-[#29211D]/10 text-[#5C4E46] hover:text-[#B52A12]"
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center py-16 bg-white rounded-2xl border border-[#D9A52B]/30">
              <Loader2 size={28} className="animate-spin text-[#B52A12]" />
              <p className="mt-3 text-xs font-semibold text-[#5C4E46]">
                {language === "hi"
                  ? "कार्यक्रम लोड हो रहे हैं..."
                  : language === "gu"
                  ? "કાર્યક્રમો લોડ થઈ રહ્યા છે..."
                  : "Loading events..."}
              </p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="max-w-xl mx-auto rounded-2xl border border-dashed border-[#D9A52B]/45 bg-white px-6 py-14 text-center">
              <CalendarDays size={26} className="mx-auto mb-3 text-[#B52A12]" />
              <p className="text-sm font-bold text-[#29211D]">{t("noEvents")}</p>
              <p className="text-xs text-[#5C4E46] mt-1">
                {language === "hi"
                  ? "महासभा कार्यालय द्वारा आगामी कार्यक्रमों का विवरण घोषित होते ही यहाँ प्रकाशित किया जाएगा।"
                  : language === "gu"
                  ? "મહાસભા કાર્યાલય દ્વારા આગામી કાર્યક્રમોની વિગત જાહેર થતાં અહીં પ્રકાશિત થશે."
                  : "Verified event notices will appear here once announced by the Mahasabha office."}
              </p>
            </div>
          ) : (
            <motion.div
              key={`${showPast}-${filter}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.25 }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {filtered.map((event, index) => (
                <EventCard key={event.id} event={event} index={index} />
              ))}
            </motion.div>
          )}
        </div>
      </section>
    </>
  );
}
