"use client";

import React from "react";
import { usePathname } from "next/navigation";

export default function Template({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  if (pathname?.startsWith("/admin")) {
    return <>{children}</>;
  }

  return (
    <div className="flex-1 flex flex-col w-full animate-[fadeIn_0.18s_ease-out_both]">
      {children}
    </div>
  );
}
