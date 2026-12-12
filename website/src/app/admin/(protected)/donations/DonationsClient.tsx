"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  IndianRupee,
  QrCode,
  CreditCard,
  Search,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Loader2,
  Clock,
} from "lucide-react";
import {
  PaymentService,
  type DonationOrderItem,
  type UpiSubmission,
} from "@/services/payment.service";
import type { AdminRole } from "@/services/admin-session";

interface DonationsClientProps {
  initialUpiSubmissions: UpiSubmission[];
  initialOrders: DonationOrderItem[];
  adminRole: AdminRole;
}

export default function DonationsClient({
  initialUpiSubmissions,
  initialOrders,
  adminRole,
}: DonationsClientProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"upi" | "orders">("upi");
  const [search, setSearch] = useState("");
  const [upiFilter, setUpiFilter] = useState<
    "ALL" | "PENDING_ADMIN_REVIEW" | "VERIFIED" | "REJECTED"
  >("ALL");
  const [orderFilter, setOrderFilter] = useState<
    "ALL" | "SUCCESS" | "PENDING" | "FAILED"
  >("ALL");

  const [reviewTarget, setReviewTarget] = useState<{
    action: "VERIFIED" | "REJECTED";
    submission: UpiSubmission;
  } | null>(null);
  const [reviewNote, setReviewNote] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const canReview = adminRole === "ADMIN" || adminRole === "SUPER_ADMIN";

  const pendingUpiCount = initialUpiSubmissions.filter(
    (s) => s.status === "PENDING_ADMIN_REVIEW"
  ).length;
  const verifiedUpiTotal = initialUpiSubmissions
    .filter((s) => s.status === "VERIFIED")
    .reduce((acc, s) => acc + s.amount, 0);
  const successfulGatewayTotal = initialOrders
    .filter((o) => o.status === "SUCCESS")
    .reduce((acc, o) => acc + Math.round(o.amount / 100), 0);

  const filteredUpi = initialUpiSubmissions.filter((item) => {
    if (upiFilter !== "ALL" && item.status !== upiFilter) return false;
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      item.donorName.toLowerCase().includes(q) ||
      item.utrNumber.toLowerCase().includes(q) ||
      item.phone.includes(q) ||
      item.category.toLowerCase().includes(q)
    );
  });

  const filteredOrders = initialOrders.filter((order) => {
    if (orderFilter !== "ALL" && order.status !== orderFilter) return false;
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      order.donorName.toLowerCase().includes(q) ||
      order.orderId.toLowerCase().includes(q) ||
      order.phone.includes(q) ||
      order.category.toLowerCase().includes(q)
    );
  });

  const handleReviewUpi = async () => {
    if (!reviewTarget || loading) return;
    setLoading(true);
    setError(null);
    try {
      await PaymentService.reviewUpiSubmission(
        reviewTarget.submission.id,
        reviewTarget.action,
        reviewNote.trim() || undefined
      );
      setSuccessMsg(
        `UTR ${reviewTarget.submission.utrNumber} marked as ${reviewTarget.action}.`
      );
      setReviewTarget(null);
      setReviewNote("");
      router.refresh();
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Failed to review UPI submission."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#1a1a1a]">
            Donations &amp; UPI Verification
          </h1>
          <p className="mt-1 text-sm text-[#777]">
            Verify manual 12-digit UPI UTR transfers and inspect Razorpay / Demo
            gateway orders.
          </p>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-[#E5DDD3] bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#888]">
              Pending UPI UTRs
            </span>
            <Clock size={16} className="text-amber-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#1a1a1a]">
            {pendingUpiCount}
          </p>
          <p className="mt-0.5 text-xs text-[#777]">
            Awaiting bank statement verification
          </p>
        </div>

        <div className="rounded-xl border border-[#E5DDD3] bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#888]">
              Verified UPI Total
            </span>
            <QrCode size={16} className="text-emerald-700" />
          </div>
          <p className="mt-2 text-2xl font-bold text-emerald-700">
            ₹{verifiedUpiTotal.toLocaleString("en-IN")}
          </p>
          <p className="mt-0.5 text-xs text-[#777]">
            {
              initialUpiSubmissions.filter((s) => s.status === "VERIFIED")
                .length
            }{" "}
            approved transfers
          </p>
        </div>

        <div className="rounded-xl border border-[#E5DDD3] bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#888]">
              Gateway / Demo Orders
            </span>
            <IndianRupee size={16} className="text-[#8B1E1E]" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#8B1E1E]">
            ₹{successfulGatewayTotal.toLocaleString("en-IN")}
          </p>
          <p className="mt-0.5 text-xs text-[#777]">
            {initialOrders.filter((o) => o.status === "SUCCESS").length}{" "}
            verified of {initialOrders.length} orders
          </p>
        </div>
      </div>

      {/* Alerts */}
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

      {/* Tabs */}
      <div className="flex border-b border-[#E5DDD3]">
        <button
          type="button"
          onClick={() => setActiveTab("upi")}
          className={`flex items-center gap-2 border-b-2 px-5 py-3 text-sm font-semibold transition-colors ${
            activeTab === "upi"
              ? "border-[#8B1E1E] text-[#8B1E1E]"
              : "border-transparent text-[#777] hover:text-[#1a1a1a]"
          }`}
        >
          <QrCode size={18} />
          UPI UTR Submissions ({initialUpiSubmissions.length})
          {pendingUpiCount > 0 && (
            <span className="rounded-full bg-amber-500 px-2 py-0.5 text-[10px] font-bold text-white">
              {pendingUpiCount}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("orders")}
          className={`flex items-center gap-2 border-b-2 px-5 py-3 text-sm font-semibold transition-colors ${
            activeTab === "orders"
              ? "border-[#8B1E1E] text-[#8B1E1E]"
              : "border-transparent text-[#777] hover:text-[#1a1a1a]"
          }`}
        >
          <CreditCard size={18} />
          Gateway &amp; Demo Orders ({initialOrders.length})
        </button>
      </div>

      {/* Search & Filter Row */}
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
            placeholder="Search donor name, UTR, order ID, phone, or fund..."
            className="w-full rounded-lg border border-[#E5DDD3] bg-white pl-9 pr-4 py-2.5 text-sm text-[#1a1a1a] placeholder:text-[#aaa] focus:border-[#8B1E1E] focus:outline-none focus:ring-2 focus:ring-[#8B1E1E]/20"
          />
        </div>

        {activeTab === "upi" ? (
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: "ALL", label: "All" },
                { id: "PENDING_ADMIN_REVIEW", label: "Pending" },
                { id: "VERIFIED", label: "Verified" },
                { id: "REJECTED", label: "Rejected" },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setUpiFilter(f.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                  upiFilter === f.id
                    ? "bg-[#8B1E1E] text-white shadow-sm"
                    : "border border-[#E5DDD3] bg-white text-[#666] hover:text-[#8B1E1E]"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        ) : (
          <div className="flex flex-wrap gap-2">
            {(["ALL", "SUCCESS", "PENDING", "FAILED"] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setOrderFilter(f)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                  orderFilter === f
                    ? "bg-[#8B1E1E] text-white shadow-sm"
                    : "border border-[#E5DDD3] bg-white text-[#666] hover:text-[#8B1E1E]"
                }`}
              >
                {f === "ALL" ? "All Orders" : f}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* TAB 1: UPI UTR Submissions */}
      {activeTab === "upi" && (
        <div className="rounded-xl border border-[#E5DDD3] bg-white shadow-sm overflow-x-auto">
          {filteredUpi.length === 0 ? (
            <div className="px-6 py-12 text-center text-sm text-[#999]">
              No UPI UTR submissions found for the selected filter.
            </div>
          ) : (
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#E5DDD3] text-[11px] font-semibold uppercase text-[#999] tracking-wider">
                  <th className="px-5 py-3">12-Digit UTR</th>
                  <th className="px-5 py-3">Donor</th>
                  <th className="px-5 py-3">Amount &amp; Fund</th>
                  <th className="px-5 py-3">Contact</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Submitted</th>
                  {canReview && (
                    <th className="px-5 py-3 text-right">Actions</th>
                  )}
                </tr>
              </thead>
              <tbody>
                {filteredUpi.map((sub) => (
                  <tr
                    key={sub.id}
                    className="border-b border-[#F0ECE6] last:border-0 hover:bg-[#FAF9F7] transition-colors"
                  >
                    <td className="px-5 py-3 font-mono text-xs font-bold text-[#8B1E1E]">
                      {sub.utrNumber}
                    </td>
                    <td className="px-5 py-3">
                      <p className="font-semibold text-[#1a1a1a]">
                        {sub.donorName}
                      </p>
                      <p className="text-[11px] text-[#888] font-mono">
                        {sub.orderId}
                      </p>
                    </td>
                    <td className="px-5 py-3">
                      <p className="font-bold text-[#1a1a1a]">
                        ₹{sub.amount.toLocaleString("en-IN")}
                      </p>
                      <p className="text-xs text-[#666]">{sub.category}</p>
                    </td>
                    <td className="px-5 py-3 text-xs text-[#666]">
                      <p>{sub.phone}</p>
                      <p className="text-[#999] truncate max-w-[160px]">
                        {sub.email}
                      </p>
                    </td>
                    <td className="px-5 py-3">
                      <span
                        className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                          sub.status === "VERIFIED"
                            ? "bg-emerald-100 text-emerald-800"
                            : sub.status === "REJECTED"
                            ? "bg-red-100 text-red-800"
                            : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {sub.status === "PENDING_ADMIN_REVIEW"
                          ? "PENDING"
                          : sub.status}
                      </span>
                      {sub.reviewNote && (
                        <p className="mt-1 text-[11px] text-[#888] max-w-[160px] truncate">
                          {sub.reviewNote}
                        </p>
                      )}
                    </td>
                    <td className="px-5 py-3 text-xs text-[#888]">
                      {new Date(sub.submittedAt).toLocaleDateString("en-IN", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>
                    {canReview && (
                      <td className="px-5 py-3 text-right">
                        {sub.status === "PENDING_ADMIN_REVIEW" ? (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                setReviewTarget({
                                  action: "VERIFIED",
                                  submission: sub,
                                });
                                setReviewNote("");
                                setError(null);
                              }}
                              className="inline-flex items-center gap-1 rounded bg-emerald-700 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800 transition-colors"
                            >
                              <CheckCircle2 size={12} /> Verify
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setReviewTarget({
                                  action: "REJECTED",
                                  submission: sub,
                                });
                                setReviewNote("");
                                setError(null);
                              }}
                              className="inline-flex items-center gap-1 rounded border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100 transition-colors"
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
      )}

      {/* TAB 2: Gateway & Demo Orders */}
      {activeTab === "orders" && (
        <div className="rounded-xl border border-[#E5DDD3] bg-white shadow-sm overflow-x-auto">
          {filteredOrders.length === 0 ? (
            <div className="px-6 py-12 text-center text-sm text-[#999]">
              No donation orders match the selected filter.
            </div>
          ) : (
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#E5DDD3] text-[11px] font-semibold uppercase text-[#999] tracking-wider">
                  <th className="px-5 py-3">Order ID</th>
                  <th className="px-5 py-3">Mode</th>
                  <th className="px-5 py-3">Donor</th>
                  <th className="px-5 py-3">Amount &amp; Fund</th>
                  <th className="px-5 py-3">Payment ID</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Created</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map((order) => (
                  <tr
                    key={order.id}
                    className="border-b border-[#F0ECE6] last:border-0 hover:bg-[#FAF9F7] transition-colors"
                  >
                    <td className="px-5 py-3 font-mono text-xs font-semibold text-[#8B1E1E]">
                      {order.orderId}
                    </td>
                    <td className="px-5 py-3">
                      <span
                        className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          order.isDemo
                            ? "bg-amber-100 text-amber-800"
                            : "bg-indigo-100 text-indigo-800"
                        }`}
                      >
                        {order.isDemo ? "DEMO" : "LIVE"}
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      <p className="font-semibold text-[#1a1a1a]">
                        {order.donorName}
                      </p>
                      <p className="text-[11px] text-[#888]">{order.phone}</p>
                    </td>
                    <td className="px-5 py-3">
                      <p className="font-bold text-[#1a1a1a]">
                        ₹{Math.round(order.amount / 100).toLocaleString("en-IN")}
                      </p>
                      <p className="text-xs text-[#666]">{order.category}</p>
                    </td>
                    <td className="px-5 py-3 font-mono text-xs text-[#666]">
                      {order.razorpayPaymentId || "—"}
                    </td>
                    <td className="px-5 py-3">
                      <span
                        className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                          order.status === "SUCCESS"
                            ? "bg-emerald-100 text-emerald-800"
                            : order.status === "FAILED"
                            ? "bg-red-100 text-red-800"
                            : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {order.status}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-xs text-[#888]">
                      {new Date(order.createdAt).toLocaleDateString("en-IN", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* Review Modal */}
      {reviewTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-xl border border-[#E5DDD3] bg-white p-6 shadow-xl">
            <h3 className="text-lg font-bold text-[#1a1a1a]">
              {reviewTarget.action === "VERIFIED"
                ? "Verify UPI UTR Transfer"
                : "Reject UPI UTR Transfer"}
            </h3>
            <p className="mt-1 text-xs text-[#777]">
              UTR: <strong className="font-mono">{reviewTarget.submission.utrNumber}</strong>{" "}
              &bull; ₹{reviewTarget.submission.amount.toLocaleString("en-IN")} by{" "}
              <strong>{reviewTarget.submission.donorName}</strong>
            </p>

            <div className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-semibold uppercase text-[#555]">
                  Verification / Bank Note (Optional)
                </label>
                <textarea
                  rows={2}
                  value={reviewNote}
                  onChange={(e) => setReviewNote(e.target.value)}
                  placeholder="Bank reference or reason..."
                  className="mt-1 w-full rounded-lg border border-[#E5DDD3] bg-[#FAF9F7] px-3 py-2 text-sm text-[#1a1a1a] focus:border-[#8B1E1E] focus:outline-none"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={handleReviewUpi}
                  disabled={loading}
                  className={`flex-1 rounded-lg py-2.5 text-sm font-semibold text-white transition-colors disabled:opacity-50 ${
                    reviewTarget.action === "VERIFIED"
                      ? "bg-emerald-700 hover:bg-emerald-800"
                      : "bg-red-700 hover:bg-red-800"
                  }`}
                >
                  {loading ? (
                    <Loader2 size={16} className="mx-auto animate-spin" />
                  ) : reviewTarget.action === "VERIFIED" ? (
                    "Confirm Verified"
                  ) : (
                    "Confirm Rejected"
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setReviewTarget(null)}
                  className="rounded-lg border border-[#E5DDD3] px-4 py-2.5 text-sm font-semibold text-[#666] hover:bg-gray-50"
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
