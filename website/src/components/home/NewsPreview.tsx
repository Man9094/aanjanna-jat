"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Calendar, Megaphone, Loader2, AlertCircle, Bell, RotateCw } from "lucide-react";
import SectionHeading from "@/components/shared/SectionHeading";
import { useLanguage } from "@/context/LanguageContext";
import { AnnouncementService, Announcement } from "@/services/announcement.service";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export default function NewsPreview() {
  const { language } = useLanguage();
  const shouldReduceMotion = useReducedMotion();
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  const loadAnnouncements = useCallback(async () => {
    setLoading(true);
    setHasError(false);
    try {
      const data = await AnnouncementService.listPublished();
      setAnnouncements(Array.isArray(data) ? data : []);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Unknown error";
      console.warn("[NewsPreview] Announcements unavailable:", msg);
      setHasError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    AnnouncementService.listPublished()
      .then((data) => {
        if (active) {
          setAnnouncements(Array.isArray(data) ? data : []);
          setHasError(false);
        }
      })
      .catch((err) => {
        if (active) {
          const msg = err instanceof Error ? err.message : "Unknown error";
          console.warn("[NewsPreview] Announcements unavailable:", msg);
          setHasError(true);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const formatDate = (dateStr?: string | null) => {
    if (!dateStr) return "";
    const d = new Date(dateStr);
    if (Number.isNaN(d.getTime())) return "";
    return d.toLocaleDateString(language === "hi" ? "hi-IN" : language === "gu" ? "gu-IN" : "en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const featured = announcements[0];
  const dispatches = announcements.slice(1, 5);

  return (
    <section className="py-20 bg-[#FFF9EC] text-[#29211D] border-t border-[#D9A52B]/30" id="announcements-section">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <SectionHeading
          title={language === "hi" ? "आधिकारिक विज्ञप्तियां एवं समाचार" : language === "gu" ? "સત્તાવાર જાહેરાતો અને સમાચાર" : "Official Announcements & News"}
          subtitle={
            language === "hi"
              ? "अखिल भारतीय आँजणा जाट महासभा के केंद्रीय सचिवालय द्वारा जारी नवीनतम निर्णय एवं आधिकारिक सूचनाएं।"
              : language === "gu"
              ? "અખિલ ભારતીય આંજણા જાટ મહાસભા દ્વારા જારી કરાયેલ તાજેતરના નિર્ણયો અને સત્તાવાર સૂચનાઓ."
              : "Live official dispatches and resolutions published by the Central Mahasabha Secretariat."
          }
        />

        {loading ? (
          <div className="flex flex-col items-center justify-center py-16 bg-white rounded-2xl border border-[#D9A52B]/30 shadow-xs">
            <Loader2 size={32} className="animate-spin text-[#B52A12]" />
            <p className="mt-3 text-xs font-semibold text-[#5C4E46]">
              {language === "hi" ? "नवीनतम विज्ञप्तियां लोड हो रही हैं..." : language === "gu" ? "જાહેરાતો લોડ થઈ રહી છે..." : "Loading latest announcements..."}
            </p>
          </div>
        ) : hasError ? (
          <div className="rounded-2xl border border-[#D9A52B]/40 bg-white p-8 text-center max-w-2xl mx-auto shadow-xs">
            <AlertCircle size={24} className="mx-auto mb-2.5 text-[#B52A12]" />
            <p className="text-sm font-bold text-[#29211D]">
              {language === "hi"
                ? "आधिकारिक विज्ञप्तियां अभी लोड नहीं हो सकीं"
                : language === "gu"
                ? "સત્તાવાર જાહેરાતો હાલ લોડ થઈ શકી નથી"
                : "Official announcements could not be loaded right now"}
            </p>
            <p className="mt-1 text-xs text-[#5C4E46]">
              {language === "hi"
                ? "कृपया कुछ क्षण बाद पुनः प्रयास करें।"
                : language === "gu"
                ? "કૃપા કરીને થોડી ક્ષણો પછી ફરી પ્રયાસ કરો."
                : "Please try again in a moment."}
            </p>
            <button
              type="button"
              onClick={loadAnnouncements}
              className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#FAF2E0] border border-[#D9A52B]/60 text-xs font-semibold text-[#B52A12] hover:bg-[#B52A12] hover:text-white transition-colors cursor-pointer"
            >
              <RotateCw size={13} />
              <span>
                {language === "hi" ? "पुनः प्रयास करें" : language === "gu" ? "ફરી પ્રયાસ કરો" : "Retry"}
              </span>
            </button>
          </div>
        ) : announcements.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#D9A52B]/40 bg-white p-12 text-center max-w-2xl mx-auto">
            <Bell size={32} className="mx-auto mb-3 text-[#D9A52B]" />
            <p className="text-base font-bold text-[#29211D]">
              {language === "hi" ? "वर्तमान में कोई नई विज्ञप्ति सक्रिय नहीं है" : language === "gu" ? "હાલમાં કોઈ નવી જાહેરાત સક્રિય નથી" : "No active public announcements at this time"}
            </p>
            <p className="mt-1 text-xs text-[#5C4E46]">
              {language === "hi"
                ? "महासभा सचिवालय द्वारा नई विज्ञप्ति जारी होते ही यहाँ प्रदर्शित की जाएगी।"
                : language === "gu"
                ? "મહાસભા સચિવાલય દ્વારા નવી જાહેરાત બહાર પાડતાં જ અહીં પ્રદર્શિત કરવામાં આવશે."
                : "New community resolutions and announcements published by the admin will appear here."}
            </p>
          </div>
        ) : (
          /* Live Database Announcements Broadsheet Layout */
          <div className="grid lg:grid-cols-12 gap-8 items-start">
            {/* Left: Featured Lead Announcement (7 Cols) */}
            {featured && (
              <motion.article
                initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.5, ease: EASE }}
                className="lg:col-span-7 bg-white p-6 sm:p-8 rounded-2xl border border-[#D9A52B]/40 shadow-xs flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between pb-3 mb-4 border-b border-[#D9A52B]/30 text-xs text-[#5C4E46]">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#FAF2E0] border border-[#D9A52B]/40 text-[#B52A12] font-bold uppercase tracking-wider text-[10px] flex items-center gap-1">
                      <Megaphone size={11} />
                      {language === "hi" ? "आधिकारिक विज्ञप्ति" : language === "gu" ? "સત્તાવાર જાહેરાત" : "Official Dispatch"}
                    </span>
                    <span className="flex items-center gap-1.5 font-medium">
                      <Calendar size={13} className="text-[#B52A12]" />
                      {formatDate(featured.createdAt)}
                    </span>
                  </div>

                  <h3 className="text-xl sm:text-2xl font-extrabold text-[#29211D] leading-tight mb-2 font-display">
                    {language === "hi" && featured.titleHi ? featured.titleHi : featured.title}
                  </h3>

                  {featured.titleHi && language !== "hi" && (
                    <p className="text-xs text-[#B52A12] font-devanagari font-bold mb-3">
                      {featured.titleHi}
                    </p>
                  )}

                  <p className="text-sm text-[#5C4E46] leading-relaxed mb-6 whitespace-pre-wrap">
                    {featured.content}
                  </p>
                </div>

                <div className="pt-4 border-t border-[#D9A52B]/20 flex items-center justify-between">
                  <span className="text-xs text-[#5C4E46] font-semibold flex items-center gap-1.5">
                    <span className="inline-block w-2 h-2 rounded-full bg-emerald-600" />
                    {language === "hi" ? "सचिवालय द्वारा जारी" : language === "gu" ? "સચિવાલય દ્વારા જારી" : "Secretariat Notice"}
                  </span>
                  <Link
                    href="/news"
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#B52A12] hover:underline"
                  >
                    {language === "hi" ? "समस्त विज्ञप्तियां देखें" : language === "gu" ? "તમામ જાહેરાતો જુઓ" : "All Announcements"}
                    <ArrowRight size={13} />
                  </Link>
                </div>
              </motion.article>
            )}

            {/* Right: Bulletin Column (5 Cols) */}
            <motion.div
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.5, delay: 0.08, ease: EASE }}
              className="lg:col-span-5 bg-white p-6 sm:p-8 rounded-2xl border border-[#D9A52B]/35 shadow-xs"
            >
              <div className="flex items-center gap-2 pb-3 mb-4 border-b border-[#D9A52B]/30">
                <Bell size={16} className="text-[#B52A12]" />
                <h4 className="text-sm font-bold text-[#B52A12] uppercase tracking-wider font-display">
                  {language === "hi" ? "सचिवालय सूचनाएं" : language === "gu" ? "સચિવાલય સૂચનાઓ" : "Secretariat Bulletins"}
                </h4>
              </div>

              {dispatches.length === 0 ? (
                <div className="py-6 text-center text-xs text-[#777]">
                  <p>{language === "hi" ? "अतिरिक्त विज्ञप्तियां शीघ्र जारी की जाएंगी।" : language === "gu" ? "વધુ જાહેરાતો ટૂંક સમયમાં જારી કરવામાં આવશે." : "Additional bulletins will appear here once published."}</p>
                </div>
              ) : (
                <div className="divide-y divide-[#D9A52B]/30">
                  {dispatches.map((ann) => (
                    <article key={ann.id} className="py-4 first:pt-0 last:pb-0">
                      <div className="flex items-center justify-between text-[11px] text-[#5C4E46] mb-1">
                        <span className="font-semibold text-[#B52A12] uppercase tracking-wider text-[10px]">
                          {language === "hi" ? "विज्ञप्ति" : language === "gu" ? "જાહેરાત" : "Notice"}
                        </span>
                        <span>{formatDate(ann.createdAt)}</span>
                      </div>

                      <h5 className="text-sm font-bold text-[#29211D] leading-snug">
                        {language === "hi" && ann.titleHi ? ann.titleHi : ann.title}
                      </h5>

                      <p className="text-xs text-[#5C4E46] line-clamp-2 mt-1 leading-relaxed">
                        {ann.content}
                      </p>
                    </article>
                  ))}
                </div>
              )}
            </motion.div>
          </div>
        )}

        <div className="text-center mt-12">
          <Link
            href="/news"
            className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-[#FAF2E0] border border-[#D9A52B] text-[#B52A12] font-bold text-sm hover:bg-[#B52A12] hover:text-white transition-all shadow-xs group"
          >
            {language === "hi" ? "समस्त विज्ञप्तियां एवं समाचार संग्रह" : language === "gu" ? "તમામ જાહેરાતો અને સમાચાર સંગ્રહ" : "All Announcements & News Archive"}
            <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
      </div>
    </section>
  );
}
