"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  UserCheck,
  UserX,
  RotateCcw,
  Loader2,
  AlertTriangle,
  FileText,
  Save,
  CheckCircle2,
} from "lucide-react";
import { MemberService } from "@/services/member.service";

export default function MemberActions({
  memberId,
  memberName,
  currentStatus,
  initialAdminNote = "",
  initialReviewNote = "",
}: {
  memberId: string;
  memberName: string;
  currentStatus: "PENDING" | "APPROVED" | "REJECTED";
  initialAdminNote?: string;
  initialReviewNote?: string;
}) {
  const router = useRouter();
  const [status, setStatus] = useState<"PENDING" | "APPROVED" | "REJECTED">(currentStatus);
  const [action, setAction] = useState<"approve" | "reject" | "pending" | null>(null);
  const [reviewNote, setReviewNote] = useState(initialReviewNote);
  const [adminNote, setAdminNote] = useState(initialAdminNote);
  const [isSavingNote, setIsSavingNote] = useState(false);
  const [noteSuccess, setNoteSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const handleAction = async () => {
    if (!action || isLoading) return;
    setIsLoading(true);
    setError(null);

    try {
      const targetStatus =
        action === "approve"
          ? "APPROVED"
          : action === "reject"
          ? "REJECTED"
          : "PENDING";

      await MemberService.updateStatus(
        memberId,
        targetStatus,
        reviewNote.trim() || undefined,
        adminNote.trim() || undefined
      );

      setStatus(targetStatus);
      router.refresh();
      setConfirmOpen(false);
      setAction(null);
    } catch (err: any) {
      setError(err?.message || "Failed to update member status");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveAdminNote = async () => {
    if (isSavingNote) return;
    setIsSavingNote(true);
    setError(null);
    try {
      await MemberService.updateAdminNote(memberId, adminNote);
      setNoteSuccess(true);
      setTimeout(() => setNoteSuccess(false), 3000);
      router.refresh();
    } catch (err: any) {
      setError(err?.message || "Failed to save admin note");
    } finally {
      setIsSavingNote(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Status Controls */}
      <div className="rounded-xl border border-[#E5DDD3] bg-white p-5 shadow-sm space-y-3">
        <div className="flex items-center justify-between border-b border-[#F0ECE6] pb-3">
          <h3 className="text-xs font-bold text-[#999] uppercase tracking-wide">
            Application Status Action
          </h3>
          <span
            className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
              status === "APPROVED"
                ? "bg-emerald-100 text-emerald-800"
                : status === "REJECTED"
                ? "bg-red-100 text-red-800"
                : "bg-amber-100 text-amber-800"
            }`}
          >
            Current: {status}
          </span>
        </div>

        {confirmOpen && action ? (
          <div className="space-y-4 pt-1">
            <div className="flex items-start gap-3">
              <AlertTriangle
                size={20}
                className={
                  action === "approve"
                    ? "text-emerald-600"
                    : action === "reject"
                    ? "text-red-600"
                    : "text-amber-600"
                }
              />
              <div>
                <h4 className="text-sm font-bold text-[#1a1a1a]">
                  Confirm{" "}
                  {action === "approve"
                    ? "Approval"
                    : action === "reject"
                    ? "Rejection"
                    : "Reset to Pending"}
                </h4>
                <p className="mt-0.5 text-xs text-[#777]">
                  {action === "approve"
                    ? `Approve ${memberName}'s membership? An official card will be activated.`
                    : action === "reject"
                    ? `Reject ${memberName}'s membership application?`
                    : `Reset ${memberName}'s application to pending review?`}
                </p>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#999] uppercase tracking-wide mb-1">
                Decision Reason / Public Note (Optional)
              </label>
              <textarea
                value={reviewNote}
                onChange={(e) => setReviewNote(e.target.value)}
                maxLength={500}
                rows={2}
                placeholder="Reason or verification note..."
                className="w-full rounded-lg border border-[#E5DDD3] bg-[#FAF9F7] px-3 py-2 text-sm text-[#1a1a1a] placeholder:text-[#aaa] focus:border-[#8B1E1E] focus:outline-none focus:ring-2 focus:ring-[#8B1E1E]/20 resize-none"
              />
            </div>

            {error && <p className="text-xs text-red-600">{error}</p>}

            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleAction}
                disabled={isLoading}
                className={`flex-1 flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-xs font-bold text-white transition-all disabled:opacity-60 cursor-pointer ${
                  action === "approve"
                    ? "bg-emerald-700 hover:bg-emerald-800"
                    : action === "reject"
                    ? "bg-red-700 hover:bg-red-800"
                    : "bg-amber-600 hover:bg-amber-700"
                }`}
              >
                {isLoading ? (
                  <Loader2 size={15} className="animate-spin" />
                ) : action === "approve" ? (
                  <UserCheck size={15} />
                ) : action === "reject" ? (
                  <UserX size={15} />
                ) : (
                  <RotateCcw size={15} />
                )}
                {isLoading
                  ? "Processing..."
                  : action === "approve"
                  ? "Confirm Approval"
                  : action === "reject"
                  ? "Confirm Rejection"
                  : "Confirm Reset"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmOpen(false);
                  setAction(null);
                  setError(null);
                }}
                disabled={isLoading}
                className="rounded-lg border border-[#E5DDD3] px-3 py-2 text-xs font-medium text-[#666] hover:bg-[#FAF9F7] transition-colors cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-2 pt-1">
            {status !== "APPROVED" && (
              <button
                type="button"
                onClick={() => {
                  setAction("approve");
                  setConfirmOpen(true);
                }}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-700 px-4 py-2.5 text-xs font-bold text-white transition-all hover:bg-emerald-800 shadow-2xs cursor-pointer"
              >
                <UserCheck size={15} />
                Approve Application
              </button>
            )}

            {status !== "REJECTED" && (
              <button
                type="button"
                onClick={() => {
                  setAction("reject");
                  setConfirmOpen(true);
                }}
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-xs font-bold text-red-700 transition-all hover:bg-red-100 cursor-pointer"
              >
                <UserX size={15} />
                Reject Application
              </button>
            )}

            {status !== "PENDING" && (
              <button
                type="button"
                onClick={() => {
                  setAction("pending");
                  setConfirmOpen(true);
                }}
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-amber-300 bg-amber-50 px-4 py-2 text-xs font-bold text-amber-800 transition-all hover:bg-amber-100 cursor-pointer"
              >
                <RotateCcw size={14} />
                Reset to Pending
              </button>
            )}
          </div>
        )}
      </div>

      {/* Private Admin Notes */}
      <div className="rounded-xl border border-[#E5DDD3] bg-white p-5 shadow-sm space-y-3">
        <div className="flex items-center gap-2 border-b border-[#F0ECE6] pb-3">
          <FileText size={16} className="text-[#8B1E1E]" />
          <h3 className="text-xs font-bold text-[#1a1a1a] uppercase tracking-wide">
            Private Admin Notes
          </h3>
        </div>
        <p className="text-[11px] text-[#777]">
          Internal administrative notes visible only to authorized committee admins. Never shown to applicants.
        </p>

        <textarea
          value={adminNote}
          onChange={(e) => setAdminNote(e.target.value)}
          rows={3}
          maxLength={1000}
          placeholder="e.g. Verified by Jodhpur committee head. Land ownership documents confirmed on 24-11-2026."
          className="w-full rounded-lg border border-[#E5DDD3] bg-[#FAF9F7] px-3.5 py-2.5 text-xs text-[#1a1a1a] placeholder:text-[#aaa] focus:border-[#8B1E1E] focus:outline-none focus:ring-2 focus:ring-[#8B1E1E]/20 resize-none"
        />

        <div className="flex items-center justify-between">
          <span className="text-[10px] text-[#aaa]">
            {adminNote.length}/1000 characters
          </span>
          <button
            type="button"
            onClick={handleSaveAdminNote}
            disabled={isSavingNote}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#8B1E1E] text-white text-xs font-bold hover:bg-[#6E1616] transition-colors disabled:opacity-50 cursor-pointer shadow-2xs"
          >
            {isSavingNote ? (
              <Loader2 size={13} className="animate-spin" />
            ) : noteSuccess ? (
              <CheckCircle2 size={13} className="text-emerald-300" />
            ) : (
              <Save size={13} />
            )}
            <span>{isSavingNote ? "Saving..." : noteSuccess ? "Saved!" : "Save Private Note"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
