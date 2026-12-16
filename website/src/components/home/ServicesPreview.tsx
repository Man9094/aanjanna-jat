"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  GraduationCap,
  Stethoscope,
  Briefcase,
  Heart,
  Scale,
  Users,
  Wheat,
  Shield,
  Rocket,
} from "lucide-react";
import SectionHeading from "@/components/shared/SectionHeading";
import { services } from "@/data/services";
import { useLanguage } from "@/context/LanguageContext";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const iconMap: Record<string, React.ElementType> = {
  "graduation-cap": GraduationCap,
  stethoscope: Stethoscope,
  briefcase: Briefcase,
  heart: Heart,
  scale: Scale,
  users: Users,
  wheat: Wheat,
  shield: Shield,
  rocket: Rocket,
};

export default function ServicesPreview() {
  const { language, t } = useLanguage();
  const shouldReduceMotion = useReducedMotion();
  const highlightedServices = services.slice(0, 6);

  return (
    <section className="py-20 bg-[#FFF9EC] text-[#29211D] border-t border-[#D9A52B]/25">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <SectionHeading
          title={t("servicesHeading")}
          subtitle={t("servicesSub")}
        />

        <div className="grid lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Community Charter */}
          <motion.div
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.55, ease: EASE }}
            className="lg:col-span-4 bg-[#FAF2E0] p-6 sm:p-8 rounded-2xl border border-[#D9A52B]/35"
          >
            <h3 className="text-xl sm:text-2xl font-bold text-[#29211D] leading-snug mb-3 font-display">
              {language === "hi"
                ? "सर्वांगीण सामाजिक उत्थान एवं सहायता"
                : language === "gu"
                ? "સર્વાંગી સામાજિક ઉત્થાન અને સહાય"
                : "Holistic Social Welfare & Community Support"}
            </h3>
            <p className="text-xs sm:text-sm text-[#5C4E46] leading-relaxed mb-6">
              {language === "hi"
                ? "महासभा शिक्षा, चिकित्सा सहायता, किसान अधिकारों और रोजगारोन्मुखी मार्गदर्शन के माध्यम से समाज के प्रत्येक परिवार तक पहुँचने के लिए प्रतिबद्ध है।"
                : language === "gu"
                ? "મહાસભા શિક્ષણ, તબીબી સહાય, ખેડૂત અધિકારો અને રોજગાર માર્ગદર્શન દ્વારા સમાજના દરેક પરિવાર સુધી પહોંચવા કટિબદ્ધ છે."
                : "Committed to supporting families through education guidance, rural healthcare, farmer advocacy, and youth employment initiatives."}
            </p>
            <div className="pt-4 border-t border-[#D9A52B]/30 text-xs text-[#5C4E46]">
              <div className="flex items-center justify-between">
                <span className="font-semibold">
                  {language === "hi"
                    ? "सक्रिय क्षेत्र"
                    : language === "gu"
                    ? "સક્રિય પ્રકલ્પો"
                    : "Active Programs"}
                </span>
                <span className="font-bold text-[#B52A12] tabular-nums">
                  {language === "hi"
                    ? `${services.length} प्रकल्प`
                    : language === "gu"
                    ? `${services.length} પ્રકલ્પો`
                    : `${services.length} Programs`}
                </span>
              </div>
            </div>
          </motion.div>

          {/* Right Column: Editorial Services List */}
          <div className="lg:col-span-8 bg-white p-6 sm:p-8 rounded-2xl border border-[#D9A52B]/35 shadow-xs divide-y divide-[#D9A52B]/25">
            {highlightedServices.map((service, index) => {
              const IconComponent = iconMap[service.icon] || Heart;
              return (
                <motion.div
                  key={service.id}
                  initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-30px" }}
                  transition={{ duration: 0.45, delay: index * 0.05, ease: EASE }}
                  className="py-4 first:pt-0 last:pb-0 flex items-start gap-4 group"
                >
                  <div className="w-10 h-10 rounded-xl bg-[#FAF2E0] border border-[#D9A52B]/40 flex items-center justify-center text-[#B52A12] shrink-0 mt-0.5 transition-colors duration-200 group-hover:bg-[#B52A12] group-hover:text-white">
                    <IconComponent size={18} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                      <h4 className="text-sm sm:text-base font-bold text-[#29211D]">
                        <Link
                          href={`/services#${service.slug}`}
                          className="hover:text-[#B52A12] transition-colors"
                        >
                          {language === "hi"
                            ? service.titleHi
                            : language === "gu"
                            ? service.titleGu || service.titleHi
                            : service.title}
                        </Link>
                      </h4>
                      <span className="text-[11px] text-[#B52A12] font-semibold">
                        {language === "hi"
                          ? "कल्याण योजना"
                          : language === "gu"
                          ? "કલ્યાણ યોજના"
                          : "Welfare Program"}
                      </span>
                    </div>
                    <p className="text-xs sm:text-[13px] text-[#5C4E46] mt-1 leading-relaxed">
                      {language === "hi"
                        ? service.descriptionHi || service.description
                        : language === "gu"
                        ? service.descriptionGu || service.description
                        : service.description}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        <div className="text-center mt-10">
          <Link
            href="/services"
            className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-[#FAF2E0] border border-[#D9A52B]/70 text-[#B52A12] font-semibold text-sm hover:bg-[#B52A12] hover:text-white transition-colors duration-200 shadow-2xs group"
          >
            <span>{t("btnAllServices")}</span>
            <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
      </div>
    </section>
  );
}
