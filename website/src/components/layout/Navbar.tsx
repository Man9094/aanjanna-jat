"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { Menu, X, ChevronDown, CreditCard } from "lucide-react";
import { cn } from "@/lib/utils";
import LanguageTranslator from "@/components/layout/LanguageTranslator";
import { useLanguage } from "@/context/LanguageContext";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export default function Navbar() {
  const pathname = usePathname();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isNavHidden, setIsNavHidden] = useState(false);
  const [mobileOpenPath, setMobileOpenPath] = useState<string | null>(null);
  const [dropdownState, setDropdownState] = useState<{ path: string; key: string } | null>(null);
  const dropdownTimeout = useRef<NodeJS.Timeout | null>(null);
  const lastScrollYRef = useRef(0);
  const directionalDeltaRef = useRef(0);
  const scrollRafRef = useRef<number | null>(null);
  const shouldReduceMotion = useReducedMotion();
  const { t } = useLanguage();

  const isMobileOpen = mobileOpenPath === pathname;
  const activeDropdown = dropdownState?.path === pathname ? dropdownState.key : null;

  const setIsMobileOpen = (open: boolean) => {
    setMobileOpenPath(open ? pathname : null);
  };

  const setActiveDropdown = (key: string | null) => {
    setDropdownState(key ? { path: pathname, key } : null);
  };

  const navLinks = [
    {
      label: t("navHome"),
      key: "home",
      href: "/",
    },
    {
      label: t("navAbout"),
      key: "about",
      href: "/about",
      children: [
        { label: t("navAboutUs"), href: "/about" },
        { label: t("navHistory"), href: "/history" },
        { label: t("navLeadership"), href: "/leadership" },
        { label: t("navCommunityMembers"), href: "/community-members" },
        { label: t("navGotras"), href: "/gotras" },
        { label: t("navVillages"), href: "/villages" },
      ],
    },
    {
      label: t("navServices"),
      key: "services",
      href: "/services",
    },
    {
      label: t("navCommunity"),
      key: "community",
      href: "/events",
      children: [
        { label: t("navEvents"), href: "/events" },
        { label: t("navNews"), href: "/news" },
        { label: t("navBusinessDirectory"), href: "/business-directory" },
        { label: t("navCareers"), href: "/careers" },
      ],
    },
    {
      label: t("navGallery"),
      key: "gallery",
      href: "/gallery",
    },
    {
      label: t("navDonation"),
      key: "donation",
      href: "/donation",
    },
  ];

  useEffect(() => {
    const syncScrollState = () => {
      scrollRafRef.current = null;
      const currentY = Math.max(0, window.scrollY);
      const step = currentY - lastScrollYRef.current;
      lastScrollYRef.current = currentY;

      setIsScrolled((prev) => {
        const next = currentY > 12;
        return prev === next ? prev : next;
      });

      // Always keep the navigation bar visible at the top of the page
      if (currentY <= 12) {
        directionalDeltaRef.current = 0;
        setIsNavHidden((prev) => (prev ? false : prev));
        return;
      }

      if (step === 0) return;

      // Reset directional accumulator on direction change to prevent slow-scroll flicker
      if (
        (step > 0 && directionalDeltaRef.current < 0) ||
        (step < 0 && directionalDeltaRef.current > 0)
      ) {
        directionalDeltaRef.current = 0;
      }
      directionalDeltaRef.current += step;

      // Hide smoothly after deliberate downward movement past the header height
      if (directionalDeltaRef.current >= 8 && currentY > 72) {
        directionalDeltaRef.current = 0;
        setIsNavHidden((prev) => (prev ? prev : true));
        setDropdownState((prev) => (prev ? null : prev));
      } else if (directionalDeltaRef.current <= -3) {
        // Reveal promptly on even a small upward scroll
        directionalDeltaRef.current = 0;
        setIsNavHidden((prev) => (prev ? false : prev));
      }
    };

    const handleScroll = () => {
      if (scrollRafRef.current !== null) return;
      scrollRafRef.current = window.requestAnimationFrame(syncScrollState);
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setDropdownState(null);
        setMobileOpenPath(null);
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("keydown", handleKeyDown);

    const frameId = window.requestAnimationFrame(() => {
      lastScrollYRef.current = Math.max(0, window.scrollY);
      directionalDeltaRef.current = 0;
      setIsScrolled(lastScrollYRef.current > 12);
      setIsNavHidden(false);
      const params = new URLSearchParams(window.location.search);
      if (params.get("open_mobile") === "true" || params.get("menu") === "mobile") {
        setMobileOpenPath(pathname);
      }
    });

    return () => {
      window.cancelAnimationFrame(frameId);
      if (scrollRafRef.current !== null) {
        window.cancelAnimationFrame(scrollRafRef.current);
        scrollRafRef.current = null;
      }
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("keydown", handleKeyDown);
      if (dropdownTimeout.current) clearTimeout(dropdownTimeout.current);
    };
  }, [pathname]);

  const handleNavLinkClick = (href: string) => {
    setDropdownState(null);
    setMobileOpenPath(null);
    directionalDeltaRef.current = 0;
    setIsNavHidden(false);
    if (pathname === href && typeof window !== "undefined") {
      window.scrollTo({
        top: 0,
        left: 0,
        behavior: shouldReduceMotion ? "instant" : "smooth",
      });
    }
  };

  const handleDropdownEnter = (key: string) => {
    if (dropdownTimeout.current) clearTimeout(dropdownTimeout.current);
    setActiveDropdown(key);
  };

  const handleDropdownLeave = () => {
    dropdownTimeout.current = setTimeout(() => {
      setActiveDropdown(null);
    }, 140);
  };

  const isLinkActive = (href: string, children?: { href: string }[]) => {
    if (href === "/") return pathname === "/";
    if (pathname === href) return true;
    if (children) {
      return children.some((child) => pathname === child.href || pathname?.startsWith(`${child.href}/`));
    }
    return pathname?.startsWith(`${href}/`) ?? false;
  };

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  return (
    <header
      onFocusCapture={() => {
        directionalDeltaRef.current = 0;
        setIsNavHidden(false);
      }}
      className={cn(
        "fixed top-0 inset-x-0 z-50 transform-gpu transition-[transform,opacity,background-color,box-shadow,border-color,padding] duration-[380ms] ease-[cubic-bezier(0.22,1,0.36,1)]",
        isScrolled ? "liquid-glass-nav-scrolled py-2" : "liquid-glass-nav py-3",
        isNavHidden && !isMobileOpen
          ? "-translate-y-full opacity-0 pointer-events-none"
          : "translate-y-0 opacity-100"
      )}
    >
      <nav
        className="max-w-7xl mx-auto px-3 sm:px-5 xl:px-6"
        aria-label="Main navigation"
      >
        <div className="flex items-center justify-between gap-2 xl:gap-3 h-14">
          {/* Official Seal & Single Organization Title */}
          <Link
            href="/"
            onClick={() => handleNavLinkClick("/")}
            className="flex items-center gap-2 xl:gap-3 group shrink-0 min-w-0"
            aria-label={t("brandTitle")}
          >
            <div className="relative w-9 h-9 sm:w-10 sm:h-10 xl:w-11 xl:h-11 rounded-full p-0.5 bg-white/95 border border-[#D9A52B]/70 shadow-xs shrink-0 transition-transform duration-300 group-hover:scale-[1.03]">
              <Image
                src="/logo.png"
                alt={t("brandTitle")}
                width={44}
                height={44}
                priority
                className="w-full h-full rounded-full object-contain"
              />
            </div>
            <span className="text-[13px] sm:text-sm lg:text-[13.5px] xl:text-[17px] font-bold text-[#B52A12] leading-none tracking-tight whitespace-nowrap truncate">
              {t("brandTitle")}
            </span>
          </Link>

          {/* Desktop Liquid Glass Navigation Pill Track */}
          <div className="hidden lg:flex items-center gap-0 xl:gap-1 px-1 xl:px-1.5 py-1 rounded-full liquid-glass-pill shrink-0">
            {navLinks.map((link) => {
              const active = isLinkActive(link.href, link.children);
              return (
                <div
                  key={link.key}
                  className="relative"
                  onMouseEnter={() => link.children && handleDropdownEnter(link.key)}
                  onMouseLeave={() => link.children && handleDropdownLeave()}
                >
                  <Link
                    href={link.href}
                    onClick={() => handleNavLinkClick(link.href)}
                    aria-current={active ? "page" : undefined}
                    aria-expanded={link.children ? activeDropdown === link.key : undefined}
                    className={cn(
                      "inline-flex items-center gap-0.5 xl:gap-1 px-2 xl:px-3.5 py-1.5 rounded-full text-xs xl:text-sm font-semibold whitespace-nowrap transition-[background-color,color,box-shadow] duration-200",
                      active
                        ? "bg-white text-[#B52A12] font-bold shadow-[0_2px_10px_rgba(41,33,29,0.08)] ring-1 ring-[#D9A52B]/30"
                        : "text-[#1B1411] hover:text-[#B52A12] hover:bg-white/65"
                    )}
                  >
                    <span className="whitespace-nowrap">{link.label}</span>
                    {link.children && (
                      <ChevronDown
                        size={13}
                        className={cn(
                          "transition-transform duration-200 text-[#29211D] shrink-0",
                          activeDropdown === link.key && "rotate-180 text-[#B52A12]"
                        )}
                      />
                    )}
                  </Link>

                  {/* Liquid Glass Dropdown Panel */}
                  <AnimatePresence>
                    {link.children && activeDropdown === link.key && (
                      <motion.div
                        initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.98 }}
                        animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
                        exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 4, scale: 0.98 }}
                        transition={{ duration: 0.2, ease: EASE }}
                        className="absolute top-full left-0 mt-2.5 w-60 rounded-2xl liquid-glass-panel overflow-hidden z-50"
                        onMouseEnter={() => handleDropdownEnter(link.key)}
                        onMouseLeave={handleDropdownLeave}
                      >
                        <div className="p-1.5 space-y-0.5">
                          {link.children.map((child) => {
                            const childActive = pathname === child.href;
                            return (
                              <Link
                                key={child.href}
                                href={child.href}
                                aria-current={childActive ? "page" : undefined}
                                className={cn(
                                  "block px-3.5 py-2 rounded-xl transition-colors text-[13px] font-semibold whitespace-nowrap",
                                  childActive
                                    ? "bg-[#B52A12]/10 text-[#B52A12] font-bold"
                                    : "text-[#1B1411] hover:bg-white/80 hover:text-[#B52A12]"
                                )}
                                onClick={() => handleNavLinkClick(child.href)}
                              >
                                {child.label}
                              </Link>
                            );
                          })}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>

          {/* Right Controls: Language Selector & Single Membership Card CTA */}
          <div className="flex items-center gap-1.5 xl:gap-2 shrink-0">
            <LanguageTranslator
              id="desktop"
              variant="glass"
              className="hidden lg:inline-block shrink-0"
            />
            <Link
              href="/membership"
              onClick={() => handleNavLinkClick("/membership")}
              aria-current={pathname === "/membership" ? "page" : undefined}
              className={cn(
                "hidden sm:inline-flex items-center gap-1.5 px-2.5 xl:px-4 py-1.5 xl:py-2 rounded-full text-[11px] xl:text-[13px] font-semibold whitespace-nowrap shrink-0 transition-[background-color,box-shadow,transform] duration-200 cursor-pointer",
                pathname === "/membership"
                  ? "bg-[#8F1F0B] text-white border border-[#D9A52B] shadow-sm"
                  : "bg-[#B52A12] text-white border border-[#D9A52B]/70 shadow-xs hover:bg-[#8F1F0B] hover:shadow-md active:scale-[0.98]"
              )}
            >
              <CreditCard size={14} className="text-[#E5B84B] shrink-0" />
              <span className="whitespace-nowrap">{t("navMembership")}</span>
            </Link>

            {/* Mobile Menu Toggle */}
            <button
              type="button"
              onClick={() => setIsMobileOpen(!isMobileOpen)}
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-full liquid-glass-pill text-[#29211D] hover:text-[#B52A12] transition-colors cursor-pointer shrink-0"
              aria-label={isMobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={isMobileOpen}
            >
              {isMobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Liquid Glass Navigation Sheet */}
      <AnimatePresence>
        {isMobileOpen && (
          <motion.div
            initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
            animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, height: "auto" }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
            transition={{ duration: 0.24, ease: EASE }}
            className="lg:hidden border-t border-[#D9A52B]/25 bg-[#FFF9EC]/82 backdrop-blur-xl overflow-hidden shadow-lg"
          >
            <div className="px-4 py-4 space-y-1 max-h-[78vh] overflow-y-auto">
              {navLinks.map((link) => {
                const active = isLinkActive(link.href, link.children);
                return (
                  <div key={link.key}>
                    {link.children ? (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            setActiveDropdown(activeDropdown === link.key ? null : link.key)
                          }
                          aria-expanded={activeDropdown === link.key}
                          className={cn(
                            "flex items-center justify-between w-full px-3.5 py-2.5 rounded-xl text-sm font-bold transition-colors cursor-pointer",
                            active
                              ? "bg-[#B52A12]/10 text-[#B52A12]"
                              : "text-[#1B1411] hover:bg-white/75"
                          )}
                        >
                          <span className="whitespace-nowrap">{link.label}</span>
                          <ChevronDown
                            size={16}
                            className={cn(
                              "transition-transform duration-200",
                              activeDropdown === link.key && "rotate-180 text-[#B52A12]"
                            )}
                          />
                        </button>
                        <AnimatePresence>
                          {activeDropdown === link.key && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: "auto" }}
                              exit={{ opacity: 0, height: 0 }}
                              transition={{ duration: 0.2, ease: EASE }}
                              className="pl-4 pt-1 pb-1.5 space-y-0.5 overflow-hidden"
                            >
                              {link.children.map((child) => (
                                <Link
                                  key={child.href}
                                  href={child.href}
                                  className={cn(
                                    "block px-3.5 py-2 rounded-xl text-[13px] font-semibold whitespace-nowrap transition-colors",
                                    pathname === child.href
                                      ? "bg-white text-[#B52A12] font-bold"
                                      : "text-[#1B1411] hover:text-[#B52A12] hover:bg-white/75"
                                  )}
                                  onClick={() => handleNavLinkClick(child.href)}
                                >
                                  {child.label}
                                </Link>
                              ))}
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </>
                    ) : (
                      <Link
                        href={link.href}
                        className={cn(
                          "block px-3.5 py-2.5 rounded-xl text-sm font-bold whitespace-nowrap transition-colors",
                          active
                            ? "bg-[#B52A12]/10 text-[#B52A12]"
                            : "text-[#1B1411] hover:bg-white/75 hover:text-[#B52A12]"
                        )}
                        onClick={() => handleNavLinkClick(link.href)}
                      >
                        {link.label}
                      </Link>
                    )}
                  </div>
                );
              })}

              <div className="pt-4 mt-3 border-t border-[#D9A52B]/25 space-y-3">
                <div>
                  <span className="text-[11px] font-semibold text-[#5C4E46] block mb-2 px-1">
                    {t({ hi: "भाषा चुनें", gu: "ભાષા પસંદ કરો", en: "Language" })}
                  </span>
                  <LanguageTranslator mode="segmented" />
                </div>
                <Link
                  href="/membership"
                  className="flex items-center justify-center gap-2 w-full px-5 py-3 rounded-full bg-[#B52A12] text-white text-sm font-semibold border border-[#D9A52B]/80 shadow-xs hover:bg-[#8F1F0B] transition-colors whitespace-nowrap"
                  onClick={() => handleNavLinkClick("/membership")}
                >
                  <CreditCard size={16} className="text-[#E5B84B]" />
                  <span>{t("navMembership")}</span>
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
