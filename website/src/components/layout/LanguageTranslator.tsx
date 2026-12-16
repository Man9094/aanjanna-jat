"use client";

import React, { useState, useRef, useEffect } from "react";
import { Globe, ChevronDown, Check } from "lucide-react";
import { useLanguage, Language } from "@/context/LanguageContext";
import { cn } from "@/lib/utils";

export interface LanguageOption {
  code: Language;
  name: string;
  englishName: string;
  shortCode: string;
}

export const languages: LanguageOption[] = [
  { code: "hi", name: "हिन्दी", englishName: "Hindi", shortCode: "HI" },
  { code: "gu", name: "ગુજરાતી", englishName: "Gujarati", shortCode: "GU" },
  { code: "en", name: "English", englishName: "English", shortCode: "EN" },
];

interface LanguageTranslatorProps {
  id?: string;
  className?: string;
  variant?: "dark" | "light" | "glass";
  mode?: "dropdown" | "segmented";
  align?: "left" | "right";
}

export default function LanguageTranslator({
  id = "default",
  className = "",
  variant = "light",
  mode = "dropdown",
  align = "right",
}: LanguageTranslatorProps) {
  const { language, setLanguage } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);

    const frameId = window.requestAnimationFrame(() => {
      const params = new URLSearchParams(window.location.search);
      const openParam = params.get("open_lang");
      if (openParam === "true" || params.get("menu") === "language") {
        const targetId = params.get("lang_id") || "desktop";
        if (id === targetId || id === "desktop") {
          setIsOpen(true);
        }
      }
    });

    return () => {
      window.cancelAnimationFrame(frameId);
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [id]);

  const handleSelect = (code: Language) => {
    setLanguage(code);
    setIsOpen(false);
  };

  if (mode === "segmented") {
    return (
      <div className={cn("grid grid-cols-3 gap-2 w-full", className)}>
        {languages.map((lang) => {
          const isSelected = language === lang.code;
          return (
            <button
              key={lang.code}
              type="button"
              onClick={() => handleSelect(lang.code)}
              className={cn(
                "w-full flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl text-xs font-semibold transition-colors border cursor-pointer text-center min-w-0",
                isSelected
                  ? "bg-[#B52A12] text-white border-[#B52A12] shadow-xs"
                  : "bg-white/75 text-[#29211D] border-[#D9A52B]/35 hover:bg-white hover:text-[#B52A12]"
              )}
              aria-pressed={isSelected}
              aria-label={`Select ${lang.englishName} (${lang.name})`}
            >
              <span className="truncate whitespace-nowrap text-[12px] font-semibold">
                {lang.name}
              </span>
            </button>
          );
        })}
      </div>
    );
  }

  const selected = languages.find((l) => l.code === language) || languages[0];

  const buttonStyle =
    variant === "glass"
      ? "liquid-glass-pill text-[#29211D] hover:bg-white/90 hover:border-[#B52A12]/35"
      : variant === "light"
      ? "bg-[#FAF2E0] hover:bg-[#F5E8CE] border border-[#D9A52B]/60 text-[#29211D] shadow-2xs"
      : "bg-white/15 hover:bg-white/25 border border-white/30 text-white shadow-2xs";

  return (
    <div
      className={cn("relative text-left", className ? className : "inline-block")}
      ref={dropdownRef}
    >
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "flex items-center gap-1 xl:gap-1.5 px-2.5 xl:px-3 py-1.5 xl:py-2 rounded-full text-xs font-semibold transition-colors group cursor-pointer whitespace-nowrap shrink-0",
          buttonStyle
        )}
        aria-label="Select Language"
        aria-expanded={isOpen}
      >
        <Globe size={14} className="text-[#B52A12] shrink-0" />
        <span className="font-semibold text-xs leading-none">{selected.name}</span>
        <ChevronDown
          size={12}
          className={cn(
            "transition-transform duration-200 text-[#5C4E46] shrink-0",
            isOpen && "rotate-180 text-[#B52A12]"
          )}
        />
      </button>

      {isOpen && (
        <div
          className={cn(
            "absolute mt-2 w-52 rounded-2xl liquid-glass-panel p-1.5 z-[100]",
            align === "left" ? "left-0" : "right-0"
          )}
          role="menu"
          aria-orientation="vertical"
        >
          <div className="px-3 py-1.5 text-[11px] font-semibold text-[#5C4E46] border-b border-[#D9A52B]/25 mb-1">
            {language === "hi"
              ? "भाषा चुनें"
              : language === "gu"
              ? "ભાષા પસંદ કરો"
              : "Select Language"}
          </div>
          <div className="space-y-0.5">
            {languages.map((lang) => {
              const isSelected = language === lang.code;
              return (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => handleSelect(lang.code)}
                  className={cn(
                    "flex items-center justify-between w-full px-3 py-2 text-xs rounded-xl transition-colors text-left cursor-pointer",
                    isSelected
                      ? "bg-[#B52A12]/10 text-[#B52A12] font-semibold"
                      : "text-[#29211D] hover:bg-white/80 hover:text-[#B52A12]"
                  )}
                  role="menuitem"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={cn(
                        "w-6 h-6 rounded-md text-[10px] font-bold flex items-center justify-center shrink-0",
                        isSelected
                          ? "bg-[#B52A12] text-white"
                          : "bg-[#FAF2E0] text-[#5C4E46]"
                      )}
                    >
                      {lang.shortCode}
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs leading-tight font-semibold truncate">
                        {lang.name}
                      </p>
                      <p className="text-[10px] text-[#5C4E46] leading-tight">
                        {lang.englishName}
                      </p>
                    </div>
                  </div>
                  {isSelected && <Check size={14} className="text-[#B52A12] shrink-0" />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
