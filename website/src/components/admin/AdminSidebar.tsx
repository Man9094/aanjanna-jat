"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  LayoutDashboard,
  Users,
  FolderTree,
  Calendar,
  Megaphone,
  ScrollText,
  Settings,
  LogOut,
  Menu,
  X,
  Shield,
  Loader2,
} from "lucide-react";
import type { AdminRole } from "@/services/admin-session";
import { AdminAuthService } from "@/services/admin-auth.service";
import { useLanguage } from "@/context/LanguageContext";
import type { TranslationKey } from "@/data/translations";

interface NavItem {
  labelKey: TranslationKey;
  href: string;
  icon: React.ElementType;
  minRole: AdminRole;
}

const navItems: NavItem[] = [
  { labelKey: "adminDashboard", href: "/admin", icon: LayoutDashboard, minRole: "VIEWER" },
  { labelKey: "adminMembers", href: "/admin/members", icon: Users, minRole: "VIEWER" },
  { labelKey: "adminAnnouncements", href: "/admin/announcements", icon: Megaphone, minRole: "EDITOR" },
  { labelKey: "adminDirectory", href: "/admin/directory", icon: FolderTree, minRole: "VIEWER" },
  { labelKey: "adminEvents", href: "/admin/events", icon: Calendar, minRole: "EDITOR" },
  { labelKey: "adminAuditLogs", href: "/admin/audit-logs", icon: ScrollText, minRole: "SUPER_ADMIN" },
  { labelKey: "adminSettings", href: "/admin/settings", icon: Settings, minRole: "SUPER_ADMIN" },
];

const ROLE_HIERARCHY: AdminRole[] = ["VIEWER", "EDITOR", "ADMIN", "SUPER_ADMIN"];

function hasAccess(userRole: AdminRole, minRole: AdminRole): boolean {
  return ROLE_HIERARCHY.indexOf(userRole) >= ROLE_HIERARCHY.indexOf(minRole);
}

export default function AdminSidebar({ role }: { role: AdminRole }) {
  const pathname = usePathname();
  const router = useRouter();
  const { t } = useLanguage();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [pendingTarget, setPendingTarget] = useState<{
    href: string;
    fromPathname: string;
  } | null>(null);

  const pendingHref =
    pendingTarget && pendingTarget.fromPathname === pathname
      ? pendingTarget.href
      : null;

  const visibleItems = navItems.filter((item) => hasAccess(role, item.minRole));

  const handleLogout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    try {
      await AdminAuthService.logout();
    } catch {
      // Ignore network errors on logout
    } finally {
      window.location.href = "/admin/login";
    }
  };

  const sidebarContent = (
    <div className="flex h-full flex-col">
      {/* Brand Header */}
      <div className="flex items-center gap-3 border-b border-[#E5DDD3] px-5 py-5 bg-white">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#8B1E1E] shadow-sm">
          <Shield size={20} className="text-[#C8A24A]" />
        </div>
        <div className="min-w-0">
          <h2 className="text-sm font-bold text-[#1a1a1a] tracking-tight truncate">
            {t("adminPanel")}
          </h2>
          <p className="text-[10px] text-[#8B1E1E] font-semibold tracking-wide uppercase truncate">
            Anjana Jat Mahasabha
          </p>
        </div>
      </div>

      {/* Nav List */}
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4" aria-label="Admin navigation">
        {visibleItems.map((item) => {
          const isCurrent =
            item.href === "/admin"
              ? pathname === "/admin"
              : pathname.startsWith(item.href);
          const isPending = pendingHref === item.href;
          const isActive = pendingHref ? isPending : isCurrent;

          return (
            <Link
              key={item.href}
              href={item.href}
              onMouseEnter={() => router.prefetch(item.href)}
              onFocus={() => router.prefetch(item.href)}
              onClick={() => {
                setMobileOpen(false);
                if (!isCurrent) {
                  setPendingTarget({ href: item.href, fromPathname: pathname });
                }
              }}
              className={`flex items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-150 ${
                isActive
                  ? "bg-[#8B1E1E] text-white shadow-sm font-semibold"
                  : "text-[#555] hover:bg-[#8B1E1E]/8 hover:text-[#8B1E1E]"
              }`}
            >
              <span className="flex items-center gap-3 min-w-0">
                <item.icon size={18} className={isActive ? "text-[#C8A24A]" : "shrink-0"} />
                <span className="truncate">{t(item.labelKey)}</span>
              </span>
              {isPending && (
                <Loader2 size={14} className="shrink-0 animate-spin text-[#C8A24A]" />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Logout */}
      <div className="border-t border-[#E5DDD3] bg-white px-3 py-4">
        <form onSubmit={handleLogout}>
          <button
            type="submit"
            disabled={isLoggingOut}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-[#555] transition-all hover:bg-red-50 hover:text-red-700 disabled:opacity-50 cursor-pointer"
          >
            <LogOut size={18} className="shrink-0" />
            <span>{isLoggingOut ? t("adminSigningOut") : t("adminSignOut")}</span>
          </button>
        </form>
      </div>
    </div>
  );

  return (
    <>
      <button
        type="button"
        onClick={() => setMobileOpen(!mobileOpen)}
        className="fixed left-4 top-3 z-50 flex h-10 w-10 items-center justify-center rounded-lg bg-[#8B1E1E] text-white shadow-lg lg:hidden"
        aria-label={mobileOpen ? "Close sidebar" : "Open sidebar"}
      >
        {mobileOpen ? <X size={20} /> : <Menu size={20} />}
      </button>

      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/50 lg:hidden"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-[#FEFDFB] border-r border-[#E5DDD3] shadow-xl transition-transform duration-200 lg:translate-x-0 lg:shadow-none ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
        aria-label="Admin sidebar"
      >
        {sidebarContent}
      </aside>
    </>
  );
}
