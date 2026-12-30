"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import {
  ArrowRight,
  Shield,
  Award,
  Users,
  Heart,
  BookOpen,
  Star,
  Sprout,
} from "lucide-react";
import Reveal, { useBidirectionalReveal } from "@/components/shared/Reveal";
import { useLanguage } from "@/context/LanguageContext";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export interface ObjectiveItem {
  id: number;
  titleEn: string;
  titleHi: string;
  titleGu: string;
  descEn: string;
  descHi: string;
  descGu: string;
  icon: React.ElementType;
}

export const keyObjectives: ObjectiveItem[] = [
  {
    id: 1,
    titleEn: "Authentic History Preservation & Research",
    titleHi: "प्रामाणिक इतिहास का संरक्षण एवं शोध",
    titleGu: "પ્રામાણિક ઇતિહાસનું સંરક્ષણ અને સંશોધન",
    descEn:
      "Preserving, researching, and publishing the authentic historical lineage and heritage of the Anjana community.",
    descHi: "आँजणा समाज के प्रामाणिक इतिहास का संरक्षण, शोध एवं प्रचार-प्रसार करना।",
    descGu: "આંજણા સમાજના પ્રામાણિક ઇતિહાસનું સંરક્ષણ, સંશોધન અને પ્રચાર-પ્રસાર કરવો.",
    icon: Shield,
  },
  {
    id: 2,
    titleEn: "Central OBC Representation Efforts",
    titleHi: "सेंट्रल ओबीसी में सकारात्मक प्रयास",
    titleGu: "સેન્ટ્રલ ઓબીસીમાં સકારાત્મક પ્રયાસ",
    descEn:
      "Constructive and fact-based advocacy for appropriate Central OBC representation and community recognition.",
    descHi: "सेंट्रल ओबीसी में आँजणा समाज से संबंधित विषयों पर तथ्यात्मक एवं सकारात्मक प्रयास करना।",
    descGu: "સેન્ટ્રલ ઓબીસીમાં આંજણા સમાજ સંબંધિત વિષયો પર તથ્યપૂર્ણ અને સકારાત્મક પ્રયાસો કરવા.",
    icon: Award,
  },
  {
    id: 3,
    titleEn: "Community-First Welfare & Impartiality",
    titleHi: "निष्पक्ष एवं समाजहितकारी रुख़",
    titleGu: "નિષ્પક્ષ અને સમાજહિતકારી વલણ",
    descEn:
      "Maintaining an unbiased, evidence-based, and welfare-driven stance on all critical community matters.",
    descHi: "समाज के संवेदनशील एवं महत्वपूर्ण मुद्दों पर निष्पक्ष, तथ्याधारित एवं समाजहितकारी रुख़।",
    descGu: "સમાજના સંવેદનશીલ અને મહત્વપૂર્ણ મુદ્દાઓ પર નિષ્પક્ષ, તથ્યાધારિત અને લોકકલ્યાણકારી અભિગમ.",
    icon: Heart,
  },
  {
    id: 4,
    titleEn: "Strengthening Khet-Kheda Khap Heritage",
    titleHi: "खेत-खेड़ा खाप परंपराओं का सुदृढ़ीकरण",
    titleGu: "ખેત-ખેડા ખાપ પરંપરાઓનું સુદ્રઢીકરણ",
    descEn:
      "Fostering collaboration, traditional ethics, and localized leadership across all Khet-Kheda Khap regions.",
    descHi: "खेत-खेड़ा खाप की परंपराओं, संगठन एवं नेतृत्व को सुदृढ़ करने हेतु सहयोग।",
    descGu: "ખેત-ખેડા ખાપની પરંપરાઓ, સંગઠન અને નેતૃત્વને મજબૂત કરવા માટે સહયોગ.",
    icon: Users,
  },
  {
    id: 5,
    titleEn: "Promoting Legacies of Community Icons",
    titleHi: "महापुरुषों के जीवन-चरित्र का प्रचार",
    titleGu: "મહાપુરુષોના જીવન-ચરિત્રનો પ્રચાર",
    descEn:
      "Documenting and commemorating the lives, sacrifices, and leadership of historical heroes and spiritual icons.",
    descHi:
      "आँजणा समाज के महापुरुषों के जीवन-चरित्र, योगदान एवं इतिहास पर आधारित प्रामाणिक जानकारी सार्वजनिक करना।",
    descGu:
      "આંજણા સમાજના મહાપુરુષોના જીવન-ચરિત્ર, યોગદાન અને ઇતિહાસ આધારિત પ્રામાણિક માહિતી પ્રસ્તુત કરવી.",
    icon: Star,
  },
  {
    id: 6,
    titleEn: "Youth Sports & Skill-Based Education",
    titleHi: "खेल एवं स्किल-बेस्ड एज्युकेशन",
    titleGu: "રમતગમત અને કૌશલ્ય આધારિત શિક્ષણ",
    descEn:
      "Nurturing athletic talents and expanding employment-oriented vocational training for community youth.",
    descHi:
      "समाज के युवाओं में खेल प्रतिभा को प्रोत्साहन देना तथा रोजगारोन्मुखी एवं कौशल आधारित शिक्षा के अवसर बढ़ाना।",
    descGu:
      "સમાજના યુવાનોમાં રમતગમત પ્રતિભાને પ્રોત્સાહન આપવું તેમજ રોજગારોન્મુખી શિક્ષણની તકો વધારવી.",
    icon: BookOpen,
  },
  {
    id: 7,
    titleEn: "100% Addiction-Free Community Campaign",
    titleHi: "पूर्ण रासायनिक नशा-मुक्त समाज",
    titleGu: "સંપૂર્ણ રાસાયણિક વ્યસનમુક્ત સમાજ",
    descEn:
      "Driving widespread social awareness campaigns to keep youth and families completely free from chemical substance abuse.",
    descHi:
      "समाज को रासायनिक एवं मादक पदार्थों के सेवन से मुक्त करने के लिए जागरूकता, जनअभियान एवं सामाजिक प्रयास करना।",
    descGu:
      "સમાજને રાસાયણિક અને માદક દ્રવ્યોના સેવનથી મુક્ત કરવા માટે જાગૃતિ અને જનઅભિયાન ચલાવવું.",
    icon: Shield,
  },
  {
    id: 8,
    titleEn: "Farmer Advocacy & Agrarian Rights",
    titleHi: "किसानों की आवाज",
    titleGu: "ખેડૂતોનો બુલંદ અવાજ",
    descEn:
      "Standing firmly in solidarity with farmers, voicing their agricultural challenges, and advocating agrarian prosperity.",
    descHi: "किसानों की प्रासंगिक समस्याओं एवं मुद्दों पर समर्थन तथा आवाज उठाना।",
    descGu: "ખેડૂતોની સમસ્યાઓ અને પ્રશ્નો પર અડગ સમર્થન આપવું અને ખેડૂત કલ્યાણ માટે કાર્ય કરવું.",
    icon: Sprout,
  },
];

interface MissionSectionProps {
  showHeader?: boolean;
  showViewAllButton?: boolean;
  layout?: "marquee" | "grid";
}

export default function MissionSection({
  showHeader = true,
  showViewAllButton = true,
  layout = "marquee",
}: MissionSectionProps = {}) {
  const {
    ref: cardsRevealRef,
    isVisible: areCardsVisible,
    shouldReduceMotion,
    initial: cardHiddenState,
  } = useBidirectionalReveal({ y: 18, duration: 0.48 });
  const { language, t } = useLanguage();

  const getObjectiveTitle = (obj: ObjectiveItem) => {
    if (language === "hi") return obj.titleHi;
    if (language === "gu") return obj.titleGu;
    return obj.titleEn;
  };

  const getObjectiveDesc = (obj: ObjectiveItem) => {
    if (language === "hi") return obj.descHi;
    if (language === "gu") return obj.descGu;
    return obj.descEn;
  };

  const renderCard = (obj: ObjectiveItem, isDuplicate = false, isStatic = false) => {
    const IconComponent = obj.icon;
    return (
      <article
        tabIndex={isDuplicate ? undefined : 0}
        className={`${
          isStatic ? "w-full" : "w-[290px] sm:w-[330px] shrink-0"
        } h-full rounded-2xl bg-white border border-[#D9A52B]/35 p-6 shadow-xs hover:border-[#B52A12]/60 hover:shadow-[0_12px_28px_-12px_rgba(41,33,29,0.14)] hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B52A12] transition-[transform,border-color,box-shadow] duration-250 flex flex-col`}
      >
        <div className="w-10 h-10 rounded-xl bg-[#FAF2E0] border border-[#D9A52B]/45 flex items-center justify-center text-[#B52A12] shrink-0 mb-4">
          <IconComponent className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
        </div>
        <h3 className="text-base font-bold text-[#29211D] leading-snug mb-2">
          {getObjectiveTitle(obj)}
        </h3>
        <p className="text-xs sm:text-[13px] text-[#5C4E46] leading-relaxed">
          {getObjectiveDesc(obj)}
        </p>
      </article>
    );
  };

  const renderAnimatedCard = (
    obj: ObjectiveItem,
    keyPrefix: string,
    index: number,
    isDuplicate = false,
    isStatic = false
  ) => (
    <motion.div
      key={`${keyPrefix}-${obj.id}`}
      className={isStatic ? "flex h-full" : "flex shrink-0"}
      initial={{ opacity: 0, y: 18 }}
      animate={
        areCardsVisible
          ? { opacity: 1, y: 0 }
          : { opacity: 0, y: cardHiddenState.y }
      }
      transition={
        areCardsVisible
          ? { duration: 0.48, delay: index * 0.06, ease: EASE }
          : { duration: 0, delay: 0 }
      }
    >
      {renderCard(obj, isDuplicate, isStatic)}
    </motion.div>
  );

  const showStaticGrid = layout === "grid" || shouldReduceMotion;

  return (
    <section
      id="key-resolutions"
      className="marquee-group py-20 bg-[#FAF2E0] text-[#29211D] border-t border-[#D9A52B]/25 overflow-hidden"
    >
      {showHeader && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <Reveal
            y={16}
            duration={0.55}
            innerClassName="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10"
          >
            <div className="max-w-2xl">
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-[#B52A12] leading-tight font-display">
                {t("missionTitle")}
              </h2>
              <div className="w-16 h-[3px] bg-gradient-to-r from-[#B52A12] to-[#D9A52B] rounded-full my-3" />
              <p className="text-sm sm:text-base text-[#5C4E46] leading-relaxed">
                {t("missionSubtitle")}
              </p>
            </div>
          </Reveal>
        </div>
      )}

      {/* Continuous Seamless Horizontal Marquee (All 8 Key Objectives) */}
      {showStaticGrid ? (
        <div ref={cardsRevealRef} className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {keyObjectives.map((obj, idx) =>
              shouldReduceMotion ? (
                <div key={obj.id} className="flex h-full">
                  {renderCard(obj, false, true)}
                </div>
              ) : (
                renderAnimatedCard(obj, "grid", idx, false, true)
              )
            )}
          </div>
        </div>
      ) : (
        <div
          ref={cardsRevealRef}
          className="relative w-full overflow-hidden py-2"
          aria-label={t("missionTitle")}
        >
          {/* Edge Fade Masks */}
          <div className="pointer-events-none absolute inset-y-0 left-0 w-10 sm:w-20 bg-gradient-to-r from-[#FAF2E0] to-transparent z-10" />
          <div className="pointer-events-none absolute inset-y-0 right-0 w-10 sm:w-20 bg-gradient-to-l from-[#FAF2E0] to-transparent z-10" />

          <div
            className="flex w-max animate-marquee-left"
            style={{ "--marquee-duration": "46s" } as React.CSSProperties}
          >
            <div className="flex gap-5 pr-5">
              {keyObjectives.map((obj, idx) => renderAnimatedCard(obj, "a", idx, false))}
            </div>
            <div className="flex gap-5 pr-5" aria-hidden="true">
              {keyObjectives.map((obj, idx) => renderAnimatedCard(obj, "b", idx, true))}
            </div>
          </div>
        </div>
      )}

      {/* Single Centered Action Button Directly Underneath the Scrolling Cards */}
      {showViewAllButton && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 mt-10 flex justify-center">
          <Link
            href="/mission"
            className="inline-flex items-center justify-center gap-2 px-7 py-3 rounded-full bg-[#B52A12] text-white font-semibold text-xs sm:text-sm border border-[#D9A52B]/80 shadow-xs hover:bg-[#8F1F0B] hover:shadow-md active:scale-[0.98] transition-[background-color,box-shadow,transform] duration-200 group"
          >
            <span>{t("btnOurObjectives")}</span>
            <ArrowRight
              className="w-4 h-4 text-[#E5B84B] transition-transform duration-200 group-hover:translate-x-0.5 shrink-0"
              aria-hidden="true"
            />
          </Link>
        </div>
      )}
    </section>
  );
}
