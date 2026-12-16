"use client";

import { motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import Image from "next/image";
import { MapPin, Clock, ArrowRight, CalendarDays } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export interface EventCardData {
  id: string | number;
  title: string;
  titleHi?: string | null;
  description: string;
  date: string;
  time?: string | null;
  location: string;
  category: string;
  image?: string | null;
  isUpcoming: boolean;
  registrationLink?: string | null;
}

interface EventCardProps {
  event: EventCardData;
  index: number;
}

export default function EventCard({ event, index }: EventCardProps) {
  const shouldReduceMotion = useReducedMotion();
  const { language } = useLanguage();

  const parsedDate = new Date(event.date);
  const validDate = !isNaN(parsedDate.getTime());
  const month = validDate
    ? parsedDate
        .toLocaleString(language === "hi" ? "hi-IN" : language === "gu" ? "gu-IN" : "en-US", {
          month: "short",
        })
        .toUpperCase()
    : "";
  const day = validDate ? parsedDate.getDate() : "";
  const year = validDate ? parsedDate.getFullYear() : "";

  const displayTitle = language === "hi" && event.titleHi ? event.titleHi : event.title;
  const targetHref = event.registrationLink || "/events";
  const isExternal = /^https?:\/\//i.test(targetHref);

  return (
    <motion.article
      initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-30px" }}
      transition={{ duration: 0.48, delay: shouldReduceMotion ? 0 : index * 0.07, ease: EASE }}
      className="group rounded-2xl bg-white border border-[#D9A52B]/35 overflow-hidden hover:border-[#B52A12]/60 shadow-xs hover:shadow-[0_14px_30px_-14px_rgba(41,33,29,0.16)] hover:-translate-y-0.5 transition-[transform,border-color,box-shadow] duration-250 flex flex-col justify-between h-full"
    >
      <div>
        {/* Top Visual Header with Date Seal */}
        <div className="relative h-40 bg-[#FAF2E0] border-b border-[#D9A52B]/25 p-4 flex flex-col justify-between overflow-hidden">
          {event.image && (
            <>
              <Image
                src={event.image}
                alt={displayTitle}
                fill
                loading="lazy"
                sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#29211D]/70 via-[#29211D]/25 to-transparent" />
            </>
          )}

          <div className="relative z-10 flex items-start justify-between gap-2">
            <div className="bg-white/95 border border-[#D9A52B]/50 rounded-xl px-3 py-1.5 text-center shadow-2xs min-w-[54px]">
              {validDate ? (
                <>
                  <p className="text-[10px] font-bold text-[#B52A12] tracking-wider leading-none">
                    {month}
                  </p>
                  <p className="text-xl font-extrabold text-[#29211D] leading-tight tabular-nums">
                    {day}
                  </p>
                  <p className="text-[9px] font-medium text-[#5C4E46] leading-none tabular-nums">
                    {year}
                  </p>
                </>
              ) : (
                <CalendarDays size={18} className="text-[#B52A12] mx-auto my-1" />
              )}
            </div>

            {event.isUpcoming && (
              <span className="px-3 py-1 rounded-full bg-[#B52A12] text-white text-[11px] font-semibold border border-[#D9A52B]/60">
                {language === "hi" ? "आगामी" : language === "gu" ? "આગામી" : "Upcoming"}
              </span>
            )}
          </div>

          <span className="relative z-10 self-start px-2.5 py-0.5 rounded-md bg-white/95 border border-[#D9A52B]/35 text-[#B52A12] text-[11px] font-semibold capitalize">
            {event.category}
          </span>
        </div>

        {/* Content */}
        <div className="p-5">
          <h3 className="text-base font-bold text-[#29211D] group-hover:text-[#B52A12] transition-colors mb-2 line-clamp-2 leading-snug font-display">
            {displayTitle}
          </h3>
          {event.titleHi && language !== "hi" && (
            <p className="text-xs font-semibold text-[#B52A12]/85 font-devanagari mb-2 line-clamp-1">
              {event.titleHi}
            </p>
          )}
          <p className="text-xs sm:text-[13px] text-[#5C4E46] line-clamp-2 mb-4 leading-relaxed">
            {event.description}
          </p>

          <div className="space-y-1.5 text-xs text-[#5C4E46]">
            {event.time && (
              <div className="flex items-center gap-2">
                <Clock size={13} className="text-[#B52A12] shrink-0" aria-hidden="true" />
                <span>{event.time}</span>
              </div>
            )}
            <div className="flex items-center gap-2">
              <MapPin size={13} className="text-[#B52A12] shrink-0" aria-hidden="true" />
              <span className="line-clamp-1">{event.location}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="px-5 pb-5 pt-3 border-t border-[#D9A52B]/20">
        {isExternal ? (
          <a
            href={targetHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B52A12] hover:underline"
          >
            <span>
              {language === "hi"
                ? "विवरण देखें"
                : language === "gu"
                ? "વિગતો જુઓ"
                : "View Details"}
            </span>
            <ArrowRight size={13} className="group-hover:translate-x-0.5 transition-transform" />
          </a>
        ) : (
          <Link
            href={targetHref}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B52A12] hover:underline"
          >
            <span>
              {language === "hi"
                ? "विवरण देखें"
                : language === "gu"
                ? "વિગતો જુઓ"
                : "View Details"}
            </span>
            <ArrowRight size={13} className="group-hover:translate-x-0.5 transition-transform" />
          </Link>
        )}
      </div>
    </motion.article>
  );
}
