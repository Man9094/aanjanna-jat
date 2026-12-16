"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowRight, CalendarDays, Loader2 } from "lucide-react";
import SectionHeading from "@/components/shared/SectionHeading";
import EventCard from "@/components/shared/EventCard";
import { EventService, type EventItem } from "@/services/event.service";
import { useLanguage } from "@/context/LanguageContext";

export default function EventsPreview() {
  const { language, t } = useLanguage();
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    EventService.getPublishedEvents()
      .then((data) => {
        if (active) {
          setEvents(Array.isArray(data) ? data : []);
        }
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

  const upcomingEvents = events.filter((e) => e.isUpcoming).slice(0, 3);

  return (
    <section className="py-20 bg-[#FAF2E0] text-[#29211D] border-t border-[#D9A52B]/25">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <SectionHeading title={t("eventsHeading")} subtitle={t("eventsSub")} />

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[0, 1, 2].map((slot) => (
              <div
                key={slot}
                className="rounded-2xl bg-white border border-[#D9A52B]/30 p-5 h-72 flex flex-col justify-between"
              >
                <div className="h-28 rounded-xl skeleton" />
                <div className="space-y-2.5">
                  <div className="h-4 w-3/4 rounded skeleton" />
                  <div className="h-3 w-full rounded skeleton" />
                  <div className="h-3 w-2/3 rounded skeleton" />
                </div>
              </div>
            ))}
          </div>
        ) : upcomingEvents.length === 0 ? (
          <div className="max-w-xl mx-auto rounded-2xl border border-dashed border-[#D9A52B]/50 bg-white px-6 py-12 text-center shadow-2xs">
            <div className="w-11 h-11 rounded-xl bg-[#FAF2E0] border border-[#D9A52B]/40 flex items-center justify-center mx-auto mb-3 text-[#B52A12]">
              <CalendarDays size={20} />
            </div>
            <p className="text-sm font-semibold text-[#29211D]">{t("noEvents")}</p>
            <p className="text-xs text-[#5C4E46] mt-1">
              {language === "hi"
                ? "महासभा कार्यालय द्वारा आगामी कार्यक्रम घोषित होते ही यहाँ प्रदर्शित किए जाएंगे।"
                : language === "gu"
                ? "મહાસભા કાર્યાલય દ્વારા આગામી કાર્યક્રમો જાહેર થતાં અહીં પ્રકાશિત થશે."
                : "Genuine upcoming events published by the Mahasabha office will appear here."}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {upcomingEvents.map((event, index) => (
              <EventCard key={event.id} event={event} index={index} />
            ))}
          </div>
        )}

        <div className="text-center mt-10">
          <Link
            href="/events"
            className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-white border border-[#D9A52B]/70 text-[#B52A12] font-semibold text-sm hover:bg-[#B52A12] hover:text-white transition-colors duration-200 shadow-2xs group"
          >
            {loading && <Loader2 size={14} className="animate-spin" />}
            <span>{t("btnAllEvents")}</span>
            <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
      </div>
    </section>
  );
}
