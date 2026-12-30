"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { GraduationCap, Stethoscope, Building, BookOpen, Shield, Info } from "lucide-react";
import PageHero from "@/components/shared/PageHero";
import { WhatsApp } from "@/components/shared/BrandIcons";
import { useLanguage } from "@/context/LanguageContext";

const donationCategories = [
  {
    icon: GraduationCap,
    titleEn: "Education & Youth Guidance",
    titleHi: "शिक्षा एवं युवा मार्गदर्शन कोष",
    titleGu: "શિક્ષણ અને યુવા માર્ગદર્શન ભંડોળ",
    descEn: "Support educational guidance, study materials, and mentoring for community youth",
    descHi: "मेधावी विद्यार्थियों के मार्गदर्शन एवं प्रतियोगी परीक्षा तैयारियों हेतु सहयोग।",
    descGu: "તેજસ્વી વિદ્યાર્થીઓના શિક્ષણ અને માર્ગદર્શન માટે સહાય.",
  },
  {
    icon: Stethoscope,
    titleEn: "Medical Aid & Healthcare",
    titleHi: "चिकित्सा एवं स्वास्थ्य सेवा",
    titleGu: "તબીબી સહાય અને આરોગ્ય",
    descEn: "Help with rural medical camps and patient support initiatives",
    descHi: "ग्रामीण स्वास्थ्य शिविरों एवं जरूरतमंद परिवारों की स्वास्थ्य सहायता।",
    descGu: "ગ્રામીણ આરોગ્ય શિબિરો અને દર્દીઓની સહાય.",
  },
  {
    icon: Building,
    titleEn: "Community Development",
    titleHi: "सामाजिक विकास एवं भवन निर्माण",
    titleGu: "સામાજિક વિકાસ અને ભવન નિર્માણ",
    descEn: "Community centers, student hostels, and rural infrastructure",
    descHi: "छात्रावासों, समाज भवनों एवं सामुदायिक परिसंपत्तियों का विकास।",
    descGu: "છાત્રાલયો અને સમાજ ભવનોનું નિર્માણ.",
  },
  {
    icon: BookOpen,
    titleEn: "Heritage & History Research",
    titleHi: "इतिहास संरक्षण एवं शोध",
    titleGu: "ઇતિહાસ સંરક્ષણ અને સંશોધન",
    descEn: "Preserving historical records, publications, and archives",
    descHi: "समाज के प्रामाणिक इतिहास के शोध, प्रकाशन एवं पुस्तकालय विस्तार।",
    descGu: "સમાજના પ્રામાણિક ઇતિહાસનું સંશોધન અને પ્રકાશન.",
  },
  {
    icon: Shield,
    titleEn: "Emergency & Disaster Relief",
    titleHi: "आपदा राहत एवं आपातकालीन सेवा",
    titleGu: "આપત્તિ રાહત અને ઇમરજન્સી સેવા",
    descEn: "Immediate relief during natural disasters and family distress",
    descHi: "आकस्मिक विपत्ति एवं संकट के समय जरूरतमंद परिवारों को सहायता।",
    descGu: "કુદરતી આપત્તિઓ અને આકસ્મિક સંકટ સમયે પરિવારોને સહાય.",
  },
];

export default function DonationPageClient() {
  const { language } = useLanguage();
  const [selectedCategory, setSelectedCategory] = useState(0);

  const currentCat = donationCategories[selectedCategory];
  const catTitle =
    language === "hi"
      ? currentCat.titleHi
      : language === "gu"
      ? currentCat.titleGu
      : currentCat.titleEn;
  const catDesc =
    language === "hi"
      ? currentCat.descHi
      : language === "gu"
      ? currentCat.descGu
      : currentCat.descEn;

  return (
    <>
      <PageHero
        title={language === "hi" ? "दान एवं सहयोग" : language === "gu" ? "દાન અને સહયોગ" : "Support & Donations"}
        titleHi="आँजणा जाट महासभा सामाजिक सहयोग"
        subtitle={
          language === "hi"
            ? "आपका सहयोग समाज के युवाओं, छात्रों, किसानों एवं जरूरतमंद परिवारों के उत्थान में सहायक है।"
            : language === "gu"
            ? "આપનો સહયોગ સમાજના યુવાનો, વિદ્યાર્થીઓ અને જરૂરિયાતમંદ પરિવારો માટે ઉપયોગી છે."
            : "Your support strengthens educational guidance, healthcare camps, and heritage preservation."
        }
        breadcrumbs={[
          {
            label: language === "hi" ? "दान / सहयोग" : language === "gu" ? "દાન / સહયોગ" : "Donation",
            href: "/donation",
          },
        ]}
      />

      <section className="py-16 md:py-24 bg-[#FFF9EC]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="grid lg:grid-cols-5 gap-8">
            {/* Welfare Areas */}
            <div className="lg:col-span-2 space-y-3">
              <h3 className="text-base font-bold text-[#29211D] mb-4 font-display">
                {language === "hi"
                  ? "सहयोग के प्रमुख क्षेत्र"
                  : language === "gu"
                  ? "સહયોગના મુખ્ય ક્ષેત્રો"
                  : "Welfare Initiatives"}
              </h3>
              {donationCategories.map((cat, i) => {
                const title =
                  language === "hi" ? cat.titleHi : language === "gu" ? cat.titleGu : cat.titleEn;
                const desc =
                  language === "hi" ? cat.descHi : language === "gu" ? cat.descGu : cat.descEn;
                const isSelected = selectedCategory === i;

                return (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setSelectedCategory(i)}
                    className={`w-full flex items-center gap-3 p-4 rounded-xl text-left transition-colors cursor-pointer ${
                      isSelected
                        ? "bg-white border-2 border-[#B52A12] shadow-xs"
                        : "bg-white/85 border border-[#D9A52B]/35 hover:border-[#B52A12]/60"
                    }`}
                  >
                    <div
                      className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                        isSelected
                          ? "bg-[#FAF2E0] text-[#B52A12]"
                          : "bg-[#FAF2E0]/60 text-[#5C4E46]"
                      }`}
                    >
                      <cat.icon size={18} />
                    </div>
                    <div className="min-w-0">
                      <p
                        className={`text-xs sm:text-sm font-bold leading-snug ${
                          isSelected ? "text-[#B52A12]" : "text-[#29211D]"
                        }`}
                      >
                        {title}
                      </p>
                      <p className="text-[11px] text-[#5C4E46] line-clamp-1 mt-0.5">{desc}</p>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Verified Payment Notice (No unverified QR or placeholder bank accounts) */}
            <div className="lg:col-span-3">
              <motion.div
                key={selectedCategory}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25 }}
                className="rounded-2xl bg-white border border-[#D9A52B]/35 p-6 md:p-8 shadow-xs space-y-6"
              >
                <div>
                  <h3 className="text-lg sm:text-xl font-bold text-[#B52A12] mb-1.5 font-display">
                    {catTitle}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#5C4E46] leading-relaxed">{catDesc}</p>
                </div>

                <div className="p-5 rounded-xl bg-[#FAF2E0] border border-[#D9A52B]/45 space-y-3">
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-lg bg-white border border-[#D9A52B]/40 flex items-center justify-center text-[#B52A12] shrink-0 mt-0.5">
                      <Info size={18} />
                    </div>
                    <div className="space-y-1.5">
                      <h4 className="text-sm font-bold text-[#29211D]">
                        {language === "hi"
                          ? "सत्यापित बैंक एवं ऑनलाइन भुगतान विवरण शीघ्र उपलब्ध होगा"
                          : language === "gu"
                          ? "પ્રમાણિત બેંક અને ઓનલાઇન ચુકવણી વિગતો ટૂંક સમયમાં ઉપલબ્ધ થશે"
                          : "Verified Official Bank & Payment Details Pending Publication"}
                      </h4>
                      <p className="text-xs sm:text-[13px] text-[#5C4E46] leading-relaxed">
                        {language === "hi"
                          ? "सदस्यों की सुरक्षा एवं पारदर्शिता के लिए, केवल महासभा कार्यालय द्वारा औपचारिक रूप से सत्यापित बैंक खाता एवं भुगतान माध्यम ही यहाँ प्रकाशित किए जाएंगे। सहयोग संबंधी जानकारी के लिए आधिकारिक व्हाट्सऐप पर संपर्क करें।"
                          : language === "gu"
                          ? "સભ્યોની સુરક્ષા અને પારદર્શિતા માટે, ફક્ત મહાસભા કાર્યાલય દ્વારા સત્તાવાર રીતે પ્રમાણિત બેંક ખાતા અને ચુકવણી વિગતો જ અહીં પ્રકાશિત કરવામાં આવશે. સહયોગ અંગેની માહિતી માટે સત્તાવાર વોટ્સએપ પર જોડાઓ."
                          : "For donor safety and transparency, official bank transfer and digital payment channels will be published here only after formal verification by the Mahasabha office. Please connect via official WhatsApp for contribution details."}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <a
                    href="https://wa.me/918788594494"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#B52A12] text-white font-semibold text-xs sm:text-sm border border-[#D9A52B]/70 shadow-xs hover:bg-[#8F1F0B] transition-colors"
                  >
                    <WhatsApp size={16} />
                    <span>
                      {language === "hi"
                        ? "आधिकारिक व्हाट्सऐप पर विवरण प्राप्त करें"
                        : language === "gu"
                        ? "સત્તાવાર વોટ્સએપ પર માહિતી મેળવો"
                        : "Request Verified Details on WhatsApp"}
                    </span>
                  </a>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
