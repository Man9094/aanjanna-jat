"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Bell, Trash2, Search } from "lucide-react";
import {
  SubscriptionService,
  type SubscriptionItem,
} from "@/services/subscription.service";
import type { AdminRole } from "@/services/admin-session";
import AdminEmptyState from "@/components/admin/AdminEmptyState";

interface SubscriptionsClientProps {
  initialSubscriptions: SubscriptionItem[];
  adminRole: AdminRole;
}

export default function SubscriptionsClient({
  initialSubscriptions,
  adminRole,
}: SubscriptionsClientProps) {
  const router = useRouter();
  const [sourceFilter, setSourceFilter] = useState<string>("all");
  const [search, setSearch] = useState("");

  const canDelete = adminRole === "ADMIN" || adminRole === "SUPER_ADMIN";

  const filtered = initialSubscriptions.filter((s) => {
    if (sourceFilter !== "all" && s.source !== sourceFilter) return false;
    if (!search.trim()) return true;
    return s.email.toLowerCase().includes(search.toLowerCase());
  });

  const handleDelete = async (id: string) => {
    if (!canDelete || !confirm("Remove this subscriber?")) return;
    await SubscriptionService.adminDelete(id);
    router.refresh();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#1a1a1a]">
          Newsletter &amp; Portal Waitlists
        </h1>
        <p className="mt-1 text-sm text-[#777]">
          Email subscribers from Footer Newsletter, Matrimonial, Business
          Directory, and Careers waitlists.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="relative max-w-md flex-1">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-[#aaa]"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search subscriber email..."
            className="w-full rounded-lg border border-[#E5DDD3] bg-white pl-9 pr-4 py-2.5 text-sm text-[#1a1a1a] focus:border-[#8B1E1E] focus:outline-none"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {(
            [
              "all",
              "newsletter",
              "matrimonial",
              "business-directory",
              "careers",
            ] as const
          ).map((src) => (
            <button
              key={src}
              type="button"
              onClick={() => setSourceFilter(src)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize ${
                sourceFilter === src
                  ? "bg-[#8B1E1E] text-white shadow-sm"
                  : "border border-[#E5DDD3] bg-white text-[#666]"
              }`}
            >
              {src === "all" ? "All Sources" : src.replace("-", " ")}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-xl border border-[#E5DDD3] bg-white shadow-sm overflow-x-auto">
        {filtered.length === 0 ? (
          <AdminEmptyState
            icon={Bell}
            title="No subscribers recorded yet"
            titleHi="कोई ग्राहक पंजीकृत नहीं है"
            description="Newsletter and launch waitlist signups will appear here."
          />
        ) : (
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#E5DDD3] text-[11px] font-semibold uppercase text-[#999]">
                <th className="px-5 py-3">Email Address</th>
                <th className="px-5 py-3">Channel / Waitlist</th>
                <th className="px-5 py-3">Subscribed On</th>
                {canDelete && <th className="px-5 py-3 text-right">Actions</th>}
              </tr>
            </thead>
            <tbody>
              {filtered.map((sub) => (
                <tr
                  key={sub.id}
                  className="border-b border-[#F0ECE6] last:border-0 hover:bg-[#FAF9F7]"
                >
                  <td className="px-5 py-3 font-medium text-[#1a1a1a]">
                    {sub.email}
                  </td>
                  <td className="px-5 py-3">
                    <span className="inline-block rounded-full bg-[#FAF2E0] px-2.5 py-0.5 text-[11px] font-bold capitalize text-[#B52A12]">
                      {sub.source.replace("-", " ")}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-xs text-[#888]">
                    {new Date(sub.createdAt).toLocaleDateString("en-IN", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    })}
                  </td>
                  {canDelete && (
                    <td className="px-5 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleDelete(sub.id)}
                        className="rounded p-1.5 text-red-600 hover:bg-red-50"
                        title="Remove Subscriber"
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
