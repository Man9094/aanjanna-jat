"use client";

import { Mail } from "lucide-react";
import Reveal from "@/components/shared/Reveal";
import type { Leader } from "@/data/leaders";
import { Instagram, WhatsApp } from "@/components/shared/BrandIcons";

interface LeaderCardProps {
  leader: Leader;
  index: number;
  spotlight?: boolean;
}

export default function LeaderCard({ leader, index, spotlight = false }: LeaderCardProps) {
  if (spotlight) {
    return (
      <Reveal
        y={20}
        duration={0.5}
        innerClassName="rounded-2xl bg-card border border-border overflow-hidden hover-lift"
      >
        <div className="grid md:grid-cols-3 gap-0">
          <div className="md:col-span-1 h-72 md:h-full bg-[#FAF2E0] border-b md:border-b-0 md:border-r border-[#D9A52B]/40 relative overflow-hidden flex items-center justify-center">
            <div className="w-36 h-36 rounded-full bg-[#B52A12] border-2 border-[#D9A52B] flex items-center justify-center text-white text-5xl font-bold shadow-sm">
              {leader.name.charAt(0)}
            </div>
          </div>

          <div className="md:col-span-2 p-8">
            <div className="mb-1 text-sm text-[#B52A12] font-semibold">
              {leader.designation}
            </div>
            <h3 className="text-2xl font-bold text-foreground mb-1">
              {leader.name}
            </h3>
            <p className="text-sm text-muted-foreground mb-4">
              {leader.nameHi} · {leader.designationHi}
            </p>
            <p className="text-muted-foreground leading-relaxed mb-6">
              {leader.bio}
            </p>

            <div className="flex flex-wrap items-center gap-3">
              {leader.email && (
                <a
                  href={`mailto:${leader.email}`}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FAF2E0] text-[#B52A12] text-sm hover:bg-[#B52A12] hover:text-white transition-colors"
                >
                  <Mail size={14} />
                  Email
                </a>
              )}
              {leader.social?.instagram && (
                <a
                  href={leader.social.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-8 h-8 rounded-full bg-[#FAF2E0] flex items-center justify-center text-[#5C4E46] hover:bg-[#B52A12] hover:text-white transition-colors"
                  aria-label="Instagram"
                >
                  <Instagram size={15} />
                </a>
              )}
              {leader.social?.whatsapp && (
                <a
                  href={leader.social.whatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-8 h-8 rounded-full bg-[#FAF2E0] flex items-center justify-center text-[#5C4E46] hover:bg-[#B52A12] hover:text-white transition-colors"
                  aria-label="WhatsApp"
                >
                  <WhatsApp size={15} />
                </a>
              )}
            </div>
          </div>
        </div>
      </Reveal>
    );
  }

  return (
    <Reveal
      y={18}
      duration={0.45}
      delay={index * 0.06}
      innerClassName="group rounded-2xl bg-card border border-border p-6 text-center hover-lift"
    >
      <div className="w-24 h-24 mx-auto mb-4 rounded-full bg-[#FAF2E0] border-2 border-[#D9A52B]/60 flex items-center justify-center">
        <span className="text-3xl font-bold text-[#B52A12]">
          {leader.name.charAt(0)}
        </span>
      </div>

      <h3 className="text-base font-bold text-[#29211D] group-hover:text-[#B52A12] transition-colors">
        {leader.name}
      </h3>
      <p className="text-xs text-muted-foreground mt-0.5">
        {leader.nameHi}
      </p>
      <p className="text-sm font-medium text-[#B52A12] mt-1">
        {leader.designation}
      </p>
      <p className="text-xs text-muted-foreground mt-2 line-clamp-3">
        {leader.bio}
      </p>

      {(leader.social?.instagram || leader.social?.whatsapp) && (
        <div className="flex items-center justify-center gap-2 mt-4">
          {leader.social?.instagram && (
            <a
              href={leader.social.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="w-8 h-8 rounded-full bg-[#FAF2E0] flex items-center justify-center text-[#5C4E46] hover:bg-[#B52A12] hover:text-white transition-colors"
              aria-label="Instagram"
            >
              <Instagram size={14} />
            </a>
          )}
          {leader.social?.whatsapp && (
            <a
              href={leader.social.whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              className="w-8 h-8 rounded-full bg-[#FAF2E0] flex items-center justify-center text-[#5C4E46] hover:bg-[#B52A12] hover:text-white transition-colors"
              aria-label="WhatsApp"
            >
              <WhatsApp size={14} />
            </a>
          )}
        </div>
      )}
    </Reveal>
  );
}
