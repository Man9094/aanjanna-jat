"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Shield, LogOut } from "lucide-react";
import type { AdminRole } from "@/services/admin-session";
import { AdminAuthService } from "@/services/admin-auth.service";
import LanguageTranslator from "@/components/layout/LanguageTranslator";
import { useLanguage } from "@/context/LanguageContext";

const roleLabels: Record<AdminRole, string> = {
  SUPER_ADMIN: "Super Admin",
  ADMIN: "Admin",
  EDITOR: "Editor",
  VIEWER: "Viewer",
};

export default function AdminHeader({
  adminName,
  adminRole,
}: {
  adminName: string;
  adminRole: AdminRole;
}) {
  const router = useRouter();
  const { t } = useLanguage();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    try {
      await AdminAuthService.logout();
    } catch {
      // Ignore network errors on logout
    } finally {
      window.location.href = "/admin";
    }
  };

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-[#E5DDD3] bg-white px-4 md:px-6 lg:px-8">
      {/* Left spacer for mobile menu button */}
      <div className="w-12 lg:w-0" />

      {/* Right: Language Translator, Admin identity & Sign Out */}
      <div className="ml-auto flex items-center gap-3 sm:gap-4">
        {/* Single authoritative Admin Panel Language Selector */}
        <LanguageTranslator id="admin-header-lang" variant="light" align="right" />

        <div className="hidden sm:block text-right">
          <p className="text-sm font-semibold text-[#1a1a1a] leading-tight">{adminName}</p>
          <span className="inline-block rounded-sm bg-[#8B1E1E]/10 px-1.5 py-0.5 text-[10px] font-bold text-[#8B1E1E] uppercase tracking-wide">
            {roleLabels[adminRole] || adminRole}
          </span>
        </div>
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#8B1E1E] text-[#C8A24A] shadow-sm">
          <Shield size={18} />
        </div>
        <button
          onClick={handleLogout}
          disabled={isLoggingOut}
          title={t("adminSignOut")}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#555] hover:text-[#8B1E1E] hover:bg-red-50 rounded-lg transition-colors border border-[#E5DDD3] cursor-pointer disabled:opacity-50"
        >
          <LogOut size={14} />
          <span className="hidden sm:inline">
            {isLoggingOut ? t("adminSigningOut") : t("adminSignOut")}
          </span>
        </button>
      </div>
    </header>
  );
}
