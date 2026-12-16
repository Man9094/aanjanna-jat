"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { ArrowUp } from "lucide-react";
import { useState, useEffect } from "react";
import { useLanguage } from "@/context/LanguageContext";
import { Instagram, WhatsApp } from "@/components/shared/BrandIcons";

const socialLinks = [
  {
    icon: Instagram,
    href: "https://www.instagram.com/aanjanajatmahasabha",
    label: "Instagram",
  },
  {
    icon: WhatsApp,
    href: "https://wa.me/918788594494",
    label: "WhatsApp",
  },
];

export default function Footer() {
  const { language, t } = useLanguage();
  const [showBackTop, setShowBackTop] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const handleScroll = () => {
      setShowBackTop(window.scrollY > 420);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const quickLinks = [
    { label: t("navAboutUs"), href: "/about" },
    { label: t("navHistory"), href: "/history" },
    { label: t("navLeadership"), href: "/leadership" },
    { label: t("navServices"), href: "/services" },
    { label: t("navGallery"), href: "/gallery" },
  ];

  const communityLinks = [
    { label: t("navEvents"), href: "/events" },
    { label: t("navNews"), href: "/news" },
    { label: t("navGotras"), href: "/gotras" },
    { label: t("navVillages"), href: "/villages" },
    { label: t("navDonation"), href: "/donation" },
  ];

  return (
    <>
      {/* Dignified Official Motto Strip */}
      <section className="bg-[#B52A12] text-white py-10 px-6 border-t-2 border-[#D9A52B]">
        <div className="max-w-5xl mx-auto text-center space-y-2">
          <p className="text-[#E5B84B] font-semibold text-xs tracking-wide">
            {t("brandTitle")}
          </p>
          <h3 className="text-xl sm:text-2xl font-bold text-white font-devanagari leading-snug">
            {t("officialMotto")}
          </h3>
        </div>
      </section>

      {/* Main Institutional Footer */}
      <footer
        className="bg-[#FAF2E0] text-[#29211D] border-t border-[#D9A52B]/30"
        role="contentinfo"
      >
        <div className="max-w-7xl mx-auto px-6 py-12 md:py-14">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 items-start">
            {/* Brand Identity & Social Platforms */}
            <div className="lg:col-span-6 space-y-4">
              <Link href="/" className="inline-flex items-center gap-3.5 group">
                <div className="w-12 h-12 rounded-full p-0.5 bg-white border-2 border-[#D9A52B] shadow-2xs shrink-0 transition-transform duration-300 group-hover:scale-[1.03]">
                  <Image
                    src="/logo.png"
                    alt={t("brandTitle")}
                    width={48}
                    height={48}
                    loading="lazy"
                    className="w-full h-full rounded-full object-contain"
                  />
                </div>
                <div className="min-w-0">
                  <h2 className="text-lg font-bold font-devanagari text-[#B52A12] leading-tight">
                    {t("brandTitle")}
                  </h2>
                  <p className="text-xs text-[#5C4E46] mt-0.5">{t("tagline")}</p>
                </div>
              </Link>

              <p className="text-xs sm:text-sm text-[#5C4E46] leading-relaxed max-w-md">
                {language === "hi"
                  ? "आँजणा समाज के गौरवशाली इतिहास, सांस्कृतिक धरोहर, कृषि स्वाभिमान एवं युवाओं के सर्वांगीण विकास हेतु समर्पित अखिल भारतीय संगठन।"
                  : language === "gu"
                  ? "આંજણા સમાજના ગૌરવશાળી ઇતિહાસ, સાંસ્કૃતિક વારસો, કૃષિ સ્વાભિમાન અને યુવાનોના વિકાસ માટે સમર્પિત સંગઠન."
                  : "An all-India community organization dedicated to authentic heritage preservation, agrarian dignity, and youth development."}
              </p>

              {/* Official Social Channels: Instagram & WhatsApp Only */}
              <div className="flex items-center gap-3 pt-1">
                {socialLinks.map((social) => (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-[#D9A52B]/40 text-[#29211D] text-xs font-semibold shadow-2xs hover:bg-[#B52A12] hover:text-white hover:border-[#B52A12] hover:-translate-y-0.5 transition-[transform,background-color,color,border-color] duration-200"
                    aria-label={social.label}
                  >
                    <social.icon size={16} />
                    <span>{social.label}</span>
                  </a>
                ))}
              </div>
            </div>

            {/* Quick Links */}
            <div className="lg:col-span-3">
              <h3 className="text-xs font-bold text-[#B52A12] mb-3.5 pb-1.5 border-b border-[#D9A52B]/35 inline-block">
                {language === "hi"
                  ? "महत्वपूर्ण पृष्ठ"
                  : language === "gu"
                  ? "મહત્વપૂર્ણ પૃષ્ઠો"
                  : "Quick Links"}
              </h3>
              <ul className="space-y-2">
                {quickLinks.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-xs sm:text-[13px] text-[#5C4E46] hover:text-[#B52A12] transition-colors inline-block py-0.5"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Community Links */}
            <div className="lg:col-span-3">
              <h3 className="text-xs font-bold text-[#B52A12] mb-3.5 pb-1.5 border-b border-[#D9A52B]/35 inline-block">
                {language === "hi"
                  ? "समाज मंच"
                  : language === "gu"
                  ? "સમાજ મંચ"
                  : "Community"}
              </h3>
              <ul className="space-y-2">
                {communityLinks.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-xs sm:text-[13px] text-[#5C4E46] hover:text-[#B52A12] transition-colors inline-block py-0.5"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Centered Minimal Copyright Bar */}
        <div className="border-t border-[#29211D]/10 bg-[#FFF9EC]">
          <div className="max-w-7xl mx-auto px-6 py-5 flex items-center justify-center text-center">
            <p className="text-xs text-[#5C4E46] font-medium">
              © {new Date().getFullYear()} {t("brandTitle")} ·{" "}
              {language === "hi"
                ? "सर्वाधिकार सुरक्षित"
                : language === "gu"
                ? "સર્વાધિકાર સુરક્ષિત"
                : "All Rights Reserved"}
            </p>
          </div>
        </div>
      </footer>

      {/* Subtle Back to Top Button */}
      {showBackTop && (
        <button
          type="button"
          onClick={scrollToTop}
          className="fixed bottom-6 right-6 z-40 w-10 h-10 rounded-full bg-[#B52A12] text-white flex items-center justify-center shadow-md hover:bg-[#8F1F0B] hover:-translate-y-0.5 transition-[transform,background-color] duration-200 border border-[#D9A52B]/70 cursor-pointer"
          aria-label="Back to Top"
        >
          <ArrowUp size={16} />
        </button>
      )}
    </>
  );
}
