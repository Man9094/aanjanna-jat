"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  GraduationCap,
  Search,
  CheckCircle2,
  XCircle,
  ExternalLink,
  AlertCircle,
  Loader2,
} from "lucide-react";
import {
  ScholarshipService,
  type ScholarshipApplicationItem,
} from "@/services/scholarship.service";
import type { AdminRole } from "@/services/admin-session";
import AdminEmptyState from "@/components/admin/AdminEmptyState";

interface ScholarshipsClientProps {
  initialApplications: ScholarshipApplicationItem[];
  adminRole: AdminRole;
}

export default function ScholarshipsClient({
  initialApplications,
  adminRole,
}: ScholarshipsClientProps) {
  const router = useRouter();
  const [filter, setFilter] = useState<
    "ALL" | "PENDING" | "APPROVED" | "REJECTED"
  >("ALL");
  const [search, setSearch] = useState("");
  const [reviewTarget, setReviewTarget] = useState<{
    status: "APPROVED" | "REJECTED";
    app: ScholarshipApplicationItem;
  } | null>(null);
  const [reviewNote, setReviewNote] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const canReview = adminRole === "ADMIN" || adminRole === "SUPER_ADMIN";

  const filtered = initialApplications.filter((a) => {
    if (filter !== "ALL" && a.status !== filter) return false;
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      a.studentName.toLowerCase().includes(q) ||
      a.applicationNo.toLowerCase().includes(q) ||
      a.programTitle.toLowerCase().includes(q) ||
      a.district.toLowerCase().includes(q)
    );
  });

  const handleConfirmReview = async () => {
    if (!reviewTarget || loading) return;
    setLoading(true);
    setError(null);
    try {
      await ScholarshipService.adminReviewApplication(
        reviewTarget.app.id,
        reviewTarget.status,
        reviewNote.trim() || undefined
      );
      setSuccessMsg(
        `Application ${reviewTarget.app.applicationNo} marked as ${reviewTarget.status}.`
      );
      setReviewTarget(null);
      setReviewNote("");
      router.refresh();
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Failed to review application."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#1a1a1a]">
          Scholarship Applications
        </h1>
        <p className="mt-1 text-sm text-[#777]">
          Review student scholarship applications submitted on /scholarship.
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
            placeholder="Search student, reference no, program, or district..."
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
            icon={GraduationCap}
            title="No scholarship applications found"
            titleHi="कोई छात्रवृत्ति आवेदन नहीं मिला"
            description="Student applications submitted from /scholarship will appear here."
          />
        ) : (
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#E5DDD3] text-[11px] font-semibold uppercase text-[#999] tracking-wider">
                <th className="px-5 py-3">Ref No</th>
                <th className="px-5 py-3">Student &amp; Gotra</th>
                <th className="px-5 py-3">Scheme &amp; Academic</th>
                <th className="px-5 py-3">Location &amp; Contact</th>
                <th className="px-5 py-3">Status</th>
                {canReview && <th className="px-5 py-3 text-right">Actions</th>}
              </tr>
            </thead>
            <tbody>
              {filtered.map((app) => (
                <tr
                  key={app.id}
                  className="border-b border-[#F0ECE6] last:border-0 hover:bg-[#FAF9F7]"
                >
                  <td className="px-5 py-3 font-mono text-xs font-bold text-[#8B1E1E]">
                    {app.applicationNo}
                  </td>
                  <td className="px-5 py-3">
                    <p className="font-semibold text-[#1a1a1a]">
                      {app.studentName}
                    </p>
                    <p className="text-xs text-[#777]">
                      C/o {app.fatherOrSpouse} • {app.gotra}
                    </p>
                  </td>
                  <td className="px-5 py-3 text-xs">
                    <p className="font-semibold text-[#1a1a1a]">
                      {app.programTitle}
                    </p>
                    <p className="text-[#666]">
                      {app.courseOrClass} ({app.percentage}%) •{" "}
                      {app.institution}
                    </p>
                    {app.documentUrl && (
                      <a
                        href={app.documentUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[#8B1E1E] font-semibold hover:underline mt-0.5"
                      >
                        View Marksheet <ExternalLink size={11} />
                      </a>
                    )}
                  </td>
                  <td className="px-5 py-3 text-xs text-[#666]">
                    <p>
                      {app.village}, {app.district} ({app.state})
                    </p>
                    <p className="font-mono">{app.contact}</p>
                  </td>
                  <td className="px-5 py-3">
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                        app.status === "APPROVED"
                          ? "bg-emerald-100 text-emerald-800"
                          : app.status === "REJECTED"
                          ? "bg-red-100 text-red-800"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {app.status}
                    </span>
                  </td>
                  {canReview && (
                    <td className="px-5 py-3 text-right">
                      {app.status === "PENDING" ? (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setReviewTarget({ status: "APPROVED", app });
                              setReviewNote("");
                            }}
                            className="inline-flex items-center gap-1 rounded bg-emerald-700 px-2 py-1 text-xs font-semibold text-white hover:bg-emerald-800"
                          >
                            <CheckCircle2 size={12} /> Approve
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setReviewTarget({ status: "REJECTED", app });
                              setReviewNote("");
                            }}
                            className="inline-flex items-center gap-1 rounded border border-red-200 bg-red-50 px-2 py-1 text-xs font-semibold text-red-700 hover:bg-red-100"
                          >
                            <XCircle size={12} /> Reject
                          </button>
                        </div>
                      ) : (
                        <span className="text-[11px] text-[#aaa]">
                          Reviewed
                        </span>
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {reviewTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-xl border border-[#E5DDD3] bg-white p-6 shadow-xl">
            <h3 className="text-lg font-bold text-[#1a1a1a]">
              {reviewTarget.status === "APPROVED"
                ? "Approve Scholarship Application"
                : "Reject Scholarship Application"}
            </h3>
            <p className="mt-1 text-xs text-[#777]">
              {reviewTarget.app.studentName} ({reviewTarget.app.applicationNo})
            </p>
            <div className="mt-4 space-y-3">
              <textarea
                rows={2}
                value={reviewNote}
                onChange={(e) => setReviewNote(e.target.value)}
                placeholder="Committee remark (optional)..."
                className="w-full rounded-lg border border-[#E5DDD3] bg-[#FAF9F7] px-3 py-2 text-sm text-[#1a1a1a] focus:border-[#8B1E1E] focus:outline-none"
              />
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={loading}
                  onClick={handleConfirmReview}
                  className={`flex-1 rounded-lg py-2.5 text-sm font-semibold text-white disabled:opacity-50 ${
                    reviewTarget.status === "APPROVED"
                      ? "bg-emerald-700 hover:bg-emerald-800"
                      : "bg-red-700 hover:bg-red-800"
                  }`}
                >
                  {loading ? (
                    <Loader2 size={16} className="mx-auto animate-spin" />
                  ) : (
                    `Confirm ${reviewTarget.status}`
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setReviewTarget(null)}
                  className="rounded-lg border border-[#E5DDD3] px-4 py-2.5 text-sm font-semibold text-[#666]"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
