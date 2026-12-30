"use client";

import { useSyncExternalStore } from "react";
import { useReducedMotion } from "framer-motion";
import { Quote, FileEdit } from "lucide-react";
import Reveal from "@/components/shared/Reveal";
import { testimonials, type Testimonial } from "@/data/testimonials";
import { useLanguage } from "@/context/LanguageContext";
import { cn } from "@/lib/utils";

const emptySubscribe = () => () => {};

export default function TestimonialsCarousel() {
  const prefersReducedMotion = useReducedMotion();
  const isHydrated = useSyncExternalStore(emptySubscribe, () => true, () => false);
  const shouldReduceMotion = isHydrated && Boolean(prefersReducedMotion);
  const { language } = useLanguage();

  const getTestimonialName = (item: Testimonial) => {
    if (language === "hi") return item.nameHi;
    if (language === "gu") return item.nameGu;
    return item.name;
  };

  const getTestimonialLocation = (item: Testimonial) => {
    if (language === "hi") return item.locationHi;
    if (language === "gu") return item.locationGu;
    return item.location;
  };

  const getTestimonialDesignation = (item: Testimonial) => {
    if (language === "hi") return item.designationHi;
    if (language === "gu") return item.designationGu;
    return item.designation;
  };

  const getTestimonialQuote = (item: Testimonial) => {
    if (language === "hi") return item.quoteHi;
    if (language === "gu") return item.quoteGu;
    return item.quote;
  };

  const renderCard = (item: Testimonial, keyPrefix: string, isDuplicate = false) => (
    <article
      key={`${keyPrefix}-${item.id}`}
      tabIndex={isDuplicate ? undefined : 0}
      className={cn(
        "w-[310px] sm:w-[370px] shrink-0 rounded-2xl p-6 border shadow-xs transition-[transform,border-color,box-shadow] duration-250 hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B52A12] flex flex-col justify-between",
        item.isEditablePlaceholder
          ? "bg-[#FFF9EC] border-dashed border-[#D9A52B]/70"
          : "bg-white border-[#D9A52B]/35 hover:border-[#B52A12]/60"
      )}
    >
      <div>
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="w-9 h-9 rounded-xl bg-[#FAF2E0] border border-[#D9A52B]/40 flex items-center justify-center text-[#B52A12] shrink-0">
            {item.isEditablePlaceholder ? (
              <FileEdit size={16} aria-hidden="true" />
            ) : (
              <Quote size={16} aria-hidden="true" />
            )}
          </div>
          <span
            className={cn(
              "text-[11px] font-semibold px-2.5 py-0.5 rounded-full",
              item.isEditablePlaceholder
                ? "bg-[#FAF2E0] text-[#8F1F0B] border border-[#D9A52B]/60"
                : "text-[#B52A12]"
            )}
          >
            {getTestimonialLocation(item)}
          </span>
        </div>

        <blockquote className="text-xs sm:text-[13px] text-[#5C4E46] leading-relaxed mb-5">
          &ldquo;{getTestimonialQuote(item)}&rdquo;
        </blockquote>
      </div>

      <div className="pt-4 border-t border-[#D9A52B]/25">
        <h3 className="text-sm sm:text-base font-bold text-[#29211D] leading-snug">
          {getTestimonialName(item)}
        </h3>
        <p className="text-xs font-semibold text-[#A37412] mt-0.5">
          {getTestimonialDesignation(item)}
        </p>
      </div>
    </article>
  );

  return (
    <section
      id="views-enlightenment"
      className="marquee-group py-20 bg-[#FAF2E0] text-[#29211D] border-t border-[#D9A52B]/25 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Section Header */}
        <Reveal
          y={16}
          duration={0.55}
          innerClassName="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10"
        >
          <div className="max-w-2xl">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-[#B52A12] tracking-tight font-display">
              {language === "hi"
                ? "समाज के प्रबुद्ध विचार एवं मार्गदर्शन"
                : language === "gu"
                ? "સમાજના પ્રબુદ્ધ વિચારો અને માર્ગદર્શન"
                : "Enlightened Views & Reader Guidance"}
            </h2>
            <div className="w-16 h-[3px] bg-gradient-to-r from-[#B52A12] to-[#D9A52B] rounded-full my-3" />
            <p className="text-sm sm:text-base text-[#5C4E46] leading-relaxed">
              {language === "hi"
                ? "निष्ठा, स्वाभिमान, शिक्षा और सामाजिक एकता पर केंद्रित विचार एवं पाठकों हेतु मार्गदर्शक संदेश।"
                : language === "gu"
                ? "નિષ્ઠા, સ્વાભિમાન, શિક્ષણ અને સામાજિક એકતા પર કેન્દ્રિત વિચારો અને વાચકો માટે માર્ગદર્શક સંદેશાઓ."
                : "Community perspectives and reader-oriented guidance centered on dignity, education, and unity."}
            </p>
          </div>
        </Reveal>
      </div>

      {/* Automatic Seamless Horizontal Marquee */}
      {shouldReduceMotion ? (
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex gap-5 overflow-x-auto pb-4 snap-x snap-mandatory scroll-smooth">
            {testimonials.map((item) => (
              <div key={item.id} className="snap-start flex">
                {renderCard(item, "static", false)}
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="relative w-full overflow-hidden py-2">
          <div className="pointer-events-none absolute inset-y-0 left-0 w-10 sm:w-20 bg-gradient-to-r from-[#FAF2E0] to-transparent z-10" />
          <div className="pointer-events-none absolute inset-y-0 right-0 w-10 sm:w-20 bg-gradient-to-l from-[#FAF2E0] to-transparent z-10" />

          <div
            className="flex w-max animate-marquee-left"
            style={{ "--marquee-duration": "42s" } as React.CSSProperties}
          >
            <div className="flex gap-5 pr-5">
              {testimonials.map((item) => renderCard(item, "a", false))}
            </div>
            <div className="flex gap-5 pr-5" aria-hidden="true">
              {testimonials.map((item) => renderCard(item, "b", true))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
