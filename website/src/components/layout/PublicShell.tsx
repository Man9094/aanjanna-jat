"use client";

import React, { useEffect, useCallback } from "react";
import { usePathname } from "next/navigation";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";

export default function PublicShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isAdminRoute = pathname?.startsWith("/admin");

  const scrollToHash = useCallback((hash: string, smooth: boolean) => {
    const rawId = hash.startsWith("#") ? hash.slice(1) : hash;
    if (!rawId) return false;

    const targetId = decodeURIComponent(rawId);
    const el = document.getElementById(targetId);
    if (!el) return false;

    const header = document.querySelector<HTMLElement>("header");
    const headerHeight = header ? header.getBoundingClientRect().height : 80;
    const top = Math.max(0, Math.round(el.getBoundingClientRect().top + window.scrollY - headerHeight - 12));
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    window.scrollTo({
      top,
      left: 0,
      behavior: smooth && !prefersReduced ? "smooth" : "instant",
    });
    return true;
  }, []);

  // Prevent stale browser scroll restoration on route transitions
  useEffect(() => {
    if (typeof window === "undefined") return;
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
  }, []);

  // Ensure every navigation destination opens cleanly at its top (or exact hash top)
  useEffect(() => {
    if (typeof window === "undefined" || isAdminRoute) return;

    const hash = window.location.hash;
    let rafId = 0;
    let attempts = 0;

    if (hash) {
      const tryScrollHash = () => {
        if (scrollToHash(hash, true)) return;
        if (attempts < 10) {
          attempts += 1;
          rafId = window.requestAnimationFrame(tryScrollHash);
        }
      };
      rafId = window.requestAnimationFrame(tryScrollHash);
    } else {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
      rafId = window.requestAnimationFrame(() => {
        window.scrollTo({ top: 0, left: 0, behavior: "instant" });
      });
    }

    const onHashChange = () => {
      const nextHash = window.location.hash;
      if (nextHash) {
        scrollToHash(nextHash, true);
      } else {
        window.scrollTo({ top: 0, left: 0, behavior: "instant" });
      }
    };

    window.addEventListener("hashchange", onHashChange);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("hashchange", onHashChange);
    };
  }, [pathname, isAdminRoute, scrollToHash]);

  if (isAdminRoute) {
    return <>{children}</>;
  }

  return (
    <>
      <Navbar />
      <main className="flex-1 pt-[80px]" id="main-content">
        {children}
      </main>
      <Footer />
    </>
  );
}
