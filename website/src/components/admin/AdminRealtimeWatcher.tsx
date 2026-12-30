"use client";

import React, { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { Bell, RefreshCw, X, Radio } from "lucide-react";

interface AdminRealtimeWatcherProps {
  initialPendingCount?: number;
  initialTotalCount?: number;
}

export default function AdminRealtimeWatcher({
  initialPendingCount,
  initialTotalCount,
}: AdminRealtimeWatcherProps) {
  const router = useRouter();
  const [pendingCount, setPendingCount] = useState<number | null>(
    initialPendingCount ?? null
  );
  const [totalCount, setTotalCount] = useState<number | null>(
    initialTotalCount ?? null
  );
  const [newApplicationAlert, setNewApplicationAlert] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastChecked, setLastChecked] = useState<Date | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const checkLiveUpdates = async () => {
    try {
      const res = await fetch("/api/admin/stats", {
        headers: {
          "Cache-Control": "no-cache",
        },
      });

      if (!res.ok) return;

      const json = await res.json();
      const currentPending = json?.data?.pendingMembers ?? 0;
      const currentTotal = json?.data?.totalMembers ?? 0;

      setLastChecked(new Date());

      // If pending count increased or total count increased
      if (pendingCount !== null && currentPending > pendingCount) {
        const diff = currentPending - pendingCount;
        setNewApplicationAlert(
          `${diff} new membership application${diff > 1 ? "s" : ""} received!`
        );
      } else if (totalCount !== null && currentTotal > totalCount) {
        const diff = currentTotal - totalCount;
        setNewApplicationAlert(
          `${diff} new membership registration${diff > 1 ? "s" : ""} detected.`
        );
      }

      setPendingCount(currentPending);
      setTotalCount(currentTotal);
    } catch {
      // Silently fail if network hiccup during background polling
    }
  };

  useEffect(() => {
    // Initial sync
    checkLiveUpdates();

    // Poll every 20 seconds
    timerRef.current = setInterval(() => {
      checkLiveUpdates();
    }, 20000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [pendingCount, totalCount]);

  const handleManualRefresh = () => {
    setIsRefreshing(true);
    setNewApplicationAlert(null);
    router.refresh();
    setTimeout(() => {
      checkLiveUpdates();
      setIsRefreshing(false);
    }, 600);
  };

  return (
    <>
      {/* Live sync pulse badge in toolbar */}
      <div className="fixed bottom-4 right-4 z-40 hidden sm:flex items-center gap-2 rounded-full border border-[#E5DDD3] bg-white/95 px-3 py-1.5 shadow-md backdrop-blur-xs text-[11px] text-[#777]">
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
          <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
        </span>
        <span>Live Sync Active</span>
        <button
          onClick={handleManualRefresh}
          disabled={isRefreshing}
          className="ml-1 text-[#8B1E1E] hover:text-[#5c1414] transition-colors p-0.5 rounded cursor-pointer"
          title={lastChecked ? `Last checked at ${lastChecked.toLocaleTimeString()}` : "Checking for live updates"}
        >
          <RefreshCw size={12} className={isRefreshing ? "animate-spin" : ""} />
        </button>
      </div>

      {/* Real-time Notification Banner */}
      {newApplicationAlert && (
        <div className="fixed top-5 right-5 z-50 max-w-sm rounded-xl border border-amber-300 bg-white p-4 shadow-xl animate-in slide-in-from-top-4 duration-300">
          <div className="flex items-start gap-3">
            <div className="rounded-full bg-amber-100 p-2 text-amber-800 shrink-0">
              <Bell size={18} className="animate-bounce" />
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="text-xs font-bold text-[#1a1a1a] uppercase tracking-wide">
                Real-Time Notification
              </h4>
              <p className="text-xs text-[#555] mt-0.5">
                {newApplicationAlert}
              </p>
              <div className="mt-2.5 flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleManualRefresh}
                  className="rounded-lg bg-[#8B1E1E] px-3 py-1 text-xs font-bold text-white hover:bg-[#701818] transition-colors cursor-pointer"
                >
                  Refresh View Now
                </button>
                <button
                  type="button"
                  onClick={() => setNewApplicationAlert(null)}
                  className="text-xs text-[#888] hover:text-[#1a1a1a] px-2 py-1"
                >
                  Dismiss
                </button>
              </div>
            </div>
            <button
              onClick={() => setNewApplicationAlert(null)}
              className="text-[#aaa] hover:text-[#555]"
            >
              <X size={15} />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
