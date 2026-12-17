"use client";

import Reveal from "@/components/shared/Reveal";
import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  title: string;
  subtitle?: string;
  titleHi?: string;
  centered?: boolean;
  light?: boolean;
  className?: string;
}

export default function SectionHeading({
  title,
  subtitle,
  centered = true,
  light = false,
  className,
}: SectionHeadingProps) {
  return (
    <Reveal
      y={14}
      duration={0.5}
      innerClassName={cn("mb-12", centered && "text-center", className)}
    >
      <h2
        className={cn(
          "text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight mb-3 font-display",
          light ? "text-white" : "text-[#B52A12]"
        )}
      >
        {title}
      </h2>
      <div className={cn("section-divider", !centered && "mx-0")} />
      {subtitle && (
        <p
          className={cn(
            "mt-3.5 text-sm sm:text-base max-w-2xl font-normal leading-relaxed",
            centered && "mx-auto",
            light ? "text-white/85" : "text-[#5C4E46]"
          )}
        >
          {subtitle}
        </p>
      )}
    </Reveal>
  );
}
