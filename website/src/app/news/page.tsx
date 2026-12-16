"use client";

import { useState, useEffect, useCallback } from "react";
import { Megaphone, Calendar, Loader2, AlertCircle, Bell, RotateCw } from "lucide-react";
import PageHero from "@/components/shared/PageHero";
import NewsCard from "@/components/shared/NewsCard";
import { newsArticles } from "@/data/news";
import { useLanguage } from "@/context/LanguageContext";
import { AnnouncementService, Announcement } from "@/services/announcement.service";

const categories = [
  { key: "all", labelEn: "All Dispatches", labelHi: "समस्त समाचार", labelGu: "તમામ સમાચાર" },
  { key: "announcement", labelEn: "Announcements", labelHi: "विज्ञप्तियां", labelGu: "જાહેરાતો" },
  { key: "achievement", labelEn: "Achievements", labelHi: "उपलब्धियां", labelGu: "સિદ્ધિઓ" },
  { key: "press", labelEn: "Press Releases", labelHi: "प्रेस विज्ञप्ति", labelGu: "પ્રેસ નોટ" },
  { key: "notice", labelEn: "Notices", labelHi: "सूचनाएं", labelGu: "સૂચનાઓ" },
];

export default function NewsPage() {
  const { language, t } = useLanguage();
  const [filter, setFilter] = useState("all");
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loadingAnnouncements, setLoadingAnnouncements] = useState(true);
  const [announcementError, setAnnouncementError] = useState(false);

  const loadAnnouncements = useCallback(async () => {
    setLoadingAnnouncements(true);
    setAnnouncementError(false);
    try {
      const data = await AnnouncementService.listPublished();
      setAnnouncements(Array.isArray(data) ? data : []);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Unknown error";
      console.warn("[NewsPage] Announcements unavailable:", msg);
      setAnnouncementError(true);
    } finally {
      setLoadingAnnouncements(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    AnnouncementService.listPublished()
      .then((data) => {
        if (active) {
          setAnnouncements(Array.isArray(data) ? data : []);
          setAnnouncementError(false);
        }
      })
      .catch((err) => {
        if (active) {
          const msg = err instanceof Error ? err.message : "Unknown error";
          console.warn("[NewsPage] Announcements unavailable:", msg);
          setAnnouncementError(true);
        }
      })
      .finally(() => {
        if (active) setLoadingAnnouncements(false);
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

  const featured = newsArticles.find((n) => n.featured);
  const filtered = newsArticles.filter(
    (n) => filter === "all" || n.category === filter
  );

  return (
    <>
      <PageHero
        title={language === "hi" ? "समाचार एवं प्रेस विज्ञप्तियां" : language === "gu" ? "સમાચાર અને પ્રેસ જાહેરાતો" : "News & Media Dispatches"}
        titleHi="आँजणा जाट महासभा आधिकारिक सूचनाएं"
        subtitle={
          language === "hi"
            ? "महासभा के आधिकारिक निर्णयों, गतिविधियों एवं सामाजिक उपलब्धियों की प्रामाणिक जानकारी।"
            : language === "gu"
            ? "મહાસભાના સત્તાવાર નિર્ણયો, પ્રવૃત્તિઓ અને સિદ્ધિઓની માહિતી."
            : "Stay informed with the latest community news, announcements, and press releases."
        }
        breadcrumbs={[
          { label: language === "hi" ? "समाचार" : language === "gu" ? "સમાચાર" : "News", href: "/news" }
        ]}
      />

      <section className="py-16 md:py-24 bg-[#FFF9EC]">
        <div className="max-w-7xl mx-auto px-6">
          {/* Filters */}
          <div className="flex flex-wrap items-center justify-center gap-2 mb-10">
            {categories.map((cat) => {
              const label = language === "hi" ? cat.labelHi : language === "gu" ? cat.labelGu : cat.labelEn;
              return (
                <button
                  key={cat.key}
                  onClick={() => setFilter(cat.key)}
                  className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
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

          {/* Section: Live Published Database Announcements */}
          {(filter === "all" || filter === "announcement") && (
            <div className="mb-14 space-y-6">
              <div className="flex items-center gap-2.5 pb-3 border-b border-[#D9A52B]/40">
                <Megaphone size={20} className="text-[#B52A12]" />
                <h2 className="text-xl font-bold text-[#1a1a1a] font-display">
                  {language === "hi"
                    ? "महासभा आधिकारिक केंद्रीय विज्ञप्तियां"
                    : language === "gu"
                    ? "મહાસભા સત્તાવાર કેન્દ્રીય જાહેરાતો"
                    : "Official Central Secretariat Announcements"}
                </h2>
                <span className="ml-auto text-xs font-semibold text-[#8B1E1E] bg-[#FAF2E0] border border-[#D9A52B]/60 px-2.5 py-0.5 rounded-full">
                  {announcements.length} {language === "hi" ? "सक्रिय" : language === "gu" ? "સક્રિય" : "Active"}
                </span>
              </div>

              {loadingAnnouncements ? (
                <div className="py-12 bg-white rounded-2xl border border-[#D9A52B]/30 flex flex-col items-center justify-center">
                  <Loader2 size={28} className="animate-spin text-[#B52A12]" />
                  <p className="mt-2 text-xs font-medium text-[#777]">
                    {language === "hi" ? "विज्ञप्तियां लोड हो रही हैं..." : "Loading announcements..."}
                  </p>
                </div>
              ) : announcementError ? (
                <div className="rounded-xl border border-[#D9A52B]/40 bg-white p-5 text-xs text-[#29211D] flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-[#B52A12] font-semibold">
                    <AlertCircle size={16} />
                    <span>
                      {language === "hi"
                        ? "आधिकारिक विज्ञप्तियां अभी लोड नहीं हो सकीं। कृपया पुनः प्रयास करें।"
                        : language === "gu"
                        ? "સત્તાવાર જાહેરાતો હાલ લોડ થઈ શકી નથી. કૃપા કરીને ફરી પ્રયાસ કરો."
                        : "Official announcements could not be loaded right now. Please try again."}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={loadAnnouncements}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#FAF2E0] border border-[#D9A52B]/60 text-xs font-semibold text-[#B52A12] hover:bg-[#B52A12] hover:text-white transition-colors cursor-pointer"
                  >
                    <RotateCw size={12} />
                    <span>
                      {language === "hi" ? "पुनः प्रयास करें" : language === "gu" ? "ફરી પ્રયાસ કરો" : "Retry"}
                    </span>
                  </button>
                </div>
              ) : announcements.length === 0 ? (
                filter === "announcement" && (
                  <div className="rounded-2xl border border-dashed border-[#D9A52B]/40 bg-white p-10 text-center">
                    <Bell size={28} className="mx-auto mb-2 text-[#D9A52B]" />
                    <p className="text-sm font-bold text-[#1a1a1a]">
                      {language === "hi" ? "कोई सक्रिय विज्ञप्ति नहीं मिली" : "No active announcements found"}
                    </p>
                    <p className="text-xs text-[#777] mt-1">
                      {language === "hi" ? "प्रशासनिक पैनल से नई विज्ञप्ति जारी होते ही यहाँ प्रदर्शित की जाएगी।" : "Announcements published from the admin panel will appear here automatically."}
                    </p>
                  </div>
                )
              ) : (
                <div className="grid gap-6 md:grid-cols-2">
                  {announcements.map((ann) => (
                    <article
                      key={ann.id}
                      className="rounded-2xl border-2 border-[#D9A52B]/40 bg-white p-6 shadow-xs hover:border-[#B52A12] transition-colors flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between pb-3 mb-3 border-b border-[#D9A52B]/30 text-xs text-[#5C4E46]">
                          <span className="px-2.5 py-0.5 rounded-full bg-[#FAF2E0] border border-[#D9A52B]/40 text-[#B52A12] font-bold uppercase tracking-wider text-[10px]">
                            {language === "hi" ? "आधिकारिक विज्ञप्ति" : language === "gu" ? "સત્તાવાર જાહેરાત" : "Official Notice"}
                          </span>
                          <span className="flex items-center gap-1.5 font-medium">
                            <Calendar size={13} className="text-[#B52A12]" />
                            {formatDate(ann.createdAt)}
                          </span>
                        </div>

                        <h3 className="text-lg font-bold text-[#1a1a1a] mb-2 leading-snug">
                          {language === "hi" && ann.titleHi ? ann.titleHi : ann.title}
                        </h3>

                        {ann.titleHi && language !== "hi" && (
                          <p className="text-xs text-[#B52A12] font-bold font-devanagari mb-2">
                            {ann.titleHi}
                          </p>
                        )}

                        <p className="text-xs sm:text-sm text-[#5C4E46] leading-relaxed whitespace-pre-wrap">
                          {ann.content}
                        </p>
                      </div>

                      <div className="pt-4 mt-4 border-t border-[#D9A52B]/20 flex items-center justify-between text-xs">
                        <span className="text-[11px] font-semibold text-emerald-700 flex items-center gap-1">
                          <span className="inline-block w-2 h-2 rounded-full bg-emerald-500" />
                          {language === "hi" ? "सचिवालय द्वारा अनुमोदित" : "Verified Official Bulletin"}
                        </span>
                        <span className="text-[11px] text-[#999]">
                          ID: {ann.id.slice(-6).toUpperCase()}
                        </span>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Featured Editorial Article */}
          {filter === "all" && featured && (
            <div className="mb-10">
              <NewsCard article={featured} index={0} featured />
            </div>
          )}

          {/* Editorial Articles Grid */}
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered
              .filter((n) => filter !== "all" || !n.featured)
              .map((article, index) => (
                <NewsCard key={article.id} article={article} index={index} />
              ))}
          </div>

          {filtered.length === 0 && (
            <div className="max-w-xl mx-auto rounded-2xl border border-dashed border-[#D9A52B]/40 bg-white px-6 py-14 text-center">
              <p className="text-sm font-bold text-[#29211D]">
                {t("noNews")}
              </p>
              <p className="text-xs text-[#5C4E46] mt-1">
                {language === "hi"
                  ? "महासभा कार्यालय से प्रेस विज्ञप्ति जारी होने पर समाचार यहाँ प्रदर्शित किए जाएंगे।"
                  : language === "gu"
                  ? "મહાસભા કાર્યાલય દ્વારા પ્રેસ નોંધ બહાર પડતાં જ સમાચાર અહીં પ્રકાશિત કરવામાં આવશે."
                  : "Official bulletins will be showcased here once released by the secretariat."}
              </p>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
