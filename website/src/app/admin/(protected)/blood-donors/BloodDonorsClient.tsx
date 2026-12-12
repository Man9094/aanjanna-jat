"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Droplets,
  Search,
  CheckCircle2,
  XCircle,
  Trash2,
  AlertCircle,
  Loader2,
} from "lucide-react";
import {
  BloodDonorService,
  type BloodDonorItem,
} from "@/services/blood-donor.service";
import type { AdminRole } from "@/services/admin-session";
import AdminEmptyState from "@/components/admin/AdminEmptyState";

interface BloodDonorsClientProps {
  initialDonors: BloodDonorItem[];
  adminRole: AdminRole;
}

export default function BloodDonorsClient({
  initialDonors,
  adminRole,
}: BloodDonorsClientProps) {
  const router = useRouter();
  const [filter, setFilter] = useState<
    "ALL" | "PENDING" | "APPROVED" | "REJECTED"
  >("ALL");
  const [search, setSearch] = useState("");
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const canModify = adminRole === "ADMIN" || adminRole === "SUPER_ADMIN";

  const filtered = initialDonors.filter((d) => {
    if (filter !== "ALL" && d.status !== filter) return false;
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      d.name.toLowerCase().includes(q) ||
      d.phone.includes(q) ||
      d.bloodGroup.toLowerCase().includes(q) ||
      d.city.toLowerCase().includes(q)
    );
  });

  const handleReview = async (
    id: string,
    status: "APPROVED" | "REJECTED",
    isAvailable = true
  ) => {
    if (!canModify || loadingId) return;
    setLoadingId(id);
    setError(null);
    try {
      await BloodDonorService.adminReview(id, { status, isAvailable });
      setSuccessMsg(`Donor status updated to ${status}.`);
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to review donor.");
    } finally {
      setLoadingId(null);
    }
  };

  const handleDelete = async (id: string) => {
    if (!canModify || loadingId) return;
    if (!confirm("Delete this blood donor record permanently?")) return;
    setLoadingId(id);
    setError(null);
    try {
      await BloodDonorService.adminDelete(id);
      setSuccessMsg("Donor record deleted.");
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to delete donor.");
    } finally {
      setLoadingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#1a1a1a]">
          Blood Donors Registry
        </h1>
        <p className="mt-1 text-sm text-[#777]">
          Verify and manage community emergency blood donor registrations.
        </p>
      </div>

      {successMsg && (
        <div className="flex items-center justify-between rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          <span>{successMsg}</span>
          <button
            type="button"
            onClick={() => setSuccessMsg(null)}
            className="text-xs font-bold text-emerald-700 hover:underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {error && (
        <div className="flex items-center justify-between rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          <div className="flex items-center gap-2">
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={() => setError(null)}
            className="text-xs font-bold text-red-700 hover:underline"
          >
            Dismiss
          </button>
        </div>
      )}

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
            placeholder="Search name, blood group, city, or phone..."
            className="w-full rounded-lg border border-[#E5DDD3] bg-white pl-9 pr-4 py-2.5 text-sm text-[#1a1a1a] focus:border-[#8B1E1E] focus:outline-none"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {(["ALL", "PENDING", "APPROVED", "REJECTED"] as const).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                filter === f
                  ? "bg-[#8B1E1E] text-white shadow-sm"
                  : "border border-[#E5DDD3] bg-white text-[#666] hover:text-[#8B1E1E]"
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-xl border border-[#E5DDD3] bg-white shadow-sm overflow-x-auto">
        {filtered.length === 0 ? (
          <AdminEmptyState
            icon={Droplets}
            title="No blood donor records found"
            titleHi="कोई रक्तदाता रिकॉर्ड नहीं मिला"
            description="Registrations from /blood-donation will appear here for approval."
          />
        ) : (
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#E5DDD3] text-[11px] font-semibold uppercase text-[#999] tracking-wider">
                <th className="px-5 py-3">Group</th>
                <th className="px-5 py-3">Donor Name</th>
                <th className="px-5 py-3">Location</th>
                <th className="px-5 py-3">Phone</th>
                <th className="px-5 py-3">Status</th>
                {canModify && <th className="px-5 py-3 text-right">Actions</th>}
              </tr>
            </thead>
            <tbody>
              {filtered.map((donor) => (
                <tr
                  key={donor.id}
                  className="border-b border-[#F0ECE6] last:border-0 hover:bg-[#FAF9F7]"
                >
                  <td className="px-5 py-3">
                    <span className="inline-block rounded-lg bg-[#8B1E1E] px-2.5 py-1 text-xs font-extrabold text-white">
                      {donor.bloodGroup}
                    </span>
                  </td>
                  <td className="px-5 py-3">
                    <p className="font-semibold text-[#1a1a1a]">{donor.name}</p>
                    {donor.gotra && (
                      <p className="text-xs text-[#888]">Gotra: {donor.gotra}</p>
                    )}
                  </td>
                  <td className="px-5 py-3 text-xs text-[#666]">
                    {donor.city}, {donor.state}
                  </td>
                  <td className="px-5 py-3 font-mono text-xs text-[#333]">
                    {donor.phone}
                  </td>
                  <td className="px-5 py-3">
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                        donor.status === "APPROVED"
                          ? "bg-emerald-100 text-emerald-800"
                          : donor.status === "REJECTED"
                          ? "bg-red-100 text-red-800"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {donor.status || "PENDING"}
                    </span>
                  </td>
                  {canModify && (
                    <td className="px-5 py-3 text-right">
                      {loadingId === donor.id ? (
                        <Loader2
                          size={15}
                          className="animate-spin ml-auto text-[#8B1E1E]"
                        />
                      ) : (
                        <div className="inline-flex items-center gap-1.5">
                          {donor.status !== "APPROVED" && (
                            <button
                              type="button"
                              onClick={() => handleReview(donor.id, "APPROVED")}
                              className="inline-flex items-center gap-1 rounded bg-emerald-700 px-2 py-1 text-xs font-semibold text-white hover:bg-emerald-800"
                            >
                              <CheckCircle2 size={12} /> Approve
                            </button>
                          )}
                          {donor.status !== "REJECTED" && (
                            <button
                              type="button"
                              onClick={() => handleReview(donor.id, "REJECTED")}
                              className="inline-flex items-center gap-1 rounded border border-red-200 bg-red-50 px-2 py-1 text-xs font-semibold text-red-700 hover:bg-red-100"
                            >
                              <XCircle size={12} /> Reject
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleDelete(donor.id)}
                            className="rounded p-1.5 text-red-600 hover:bg-red-50"
                            title="Delete"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      )}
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
