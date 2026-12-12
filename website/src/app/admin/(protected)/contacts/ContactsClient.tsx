"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  MessageSquare,
  Search,
  CheckCircle2,
  Eye,
  Trash2,
  AlertCircle,
  Loader2,
} from "lucide-react";
import {
  ContactService,
  type ContactMessageItem,
} from "@/services/contact.service";
import type { AdminRole } from "@/services/admin-session";
import AdminEmptyState from "@/components/admin/AdminEmptyState";

interface ContactsClientProps {
  initialMessages: ContactMessageItem[];
  adminRole: AdminRole;
}

export default function ContactsClient({
  initialMessages,
  adminRole,
}: ContactsClientProps) {
  const router = useRouter();
  const [filter, setFilter] = useState<"ALL" | "UNREAD" | "READ" | "RESOLVED">(
    "ALL"
  );
  const [search, setSearch] = useState("");
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const canUpdate =
    adminRole === "EDITOR" ||
    adminRole === "ADMIN" ||
    adminRole === "SUPER_ADMIN";
  const canDelete = adminRole === "ADMIN" || adminRole === "SUPER_ADMIN";

  const filtered = initialMessages.filter((m) => {
    if (filter !== "ALL" && m.status !== filter) return false;
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      m.name.toLowerCase().includes(q) ||
      m.phone.includes(q) ||
      m.subject.toLowerCase().includes(q) ||
      m.message.toLowerCase().includes(q)
    );
  });

  const handleStatusChange = async (
    id: string,
    status: "UNREAD" | "READ" | "RESOLVED"
  ) => {
    if (!canUpdate || loadingId) return;
    setLoadingId(id);
    setError(null);
    try {
      await ContactService.adminUpdateStatus(id, status);
      setSuccessMsg(`Inquiry marked as ${status}.`);
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to update status.");
    } finally {
      setLoadingId(null);
    }
  };

  const handleDelete = async (id: string) => {
    if (!canDelete || loadingId) return;
    if (!confirm("Delete this contact inquiry permanently?")) return;
    setLoadingId(id);
    setError(null);
    try {
      await ContactService.adminDelete(id);
      setSuccessMsg("Inquiry deleted.");
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to delete inquiry.");
    } finally {
      setLoadingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#1a1a1a]">Contact Inquiries</h1>
        <p className="mt-1 text-sm text-[#777]">
          Review messages submitted via the public Contact Us helpdesk.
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
            placeholder="Search sender, phone, subject, or message..."
            className="w-full rounded-lg border border-[#E5DDD3] bg-white pl-9 pr-4 py-2.5 text-sm text-[#1a1a1a] focus:border-[#8B1E1E] focus:outline-none"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {(["ALL", "UNREAD", "READ", "RESOLVED"] as const).map((f) => (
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

      <div className="rounded-xl border border-[#E5DDD3] bg-white shadow-sm overflow-hidden">
        {filtered.length === 0 ? (
          <AdminEmptyState
            icon={MessageSquare}
            title="No contact messages found"
            titleHi="कोई संदेश प्राप्त नहीं हुआ है"
            description="Public inquiries from /contact will appear here."
          />
        ) : (
          <div className="divide-y divide-[#F0ECE6]">
            {filtered.map((msg) => (
              <div
                key={msg.id}
                className="p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4 hover:bg-[#FAF9F7] transition-colors"
              >
                <div className="space-y-1.5 min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                        msg.status === "RESOLVED"
                          ? "bg-emerald-100 text-emerald-800"
                          : msg.status === "READ"
                          ? "bg-blue-100 text-blue-800"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {msg.status}
                    </span>
                    <span className="font-semibold text-sm text-[#1a1a1a]">
                      {msg.subject}
                    </span>
                    <span className="text-xs text-[#999]">
                      • {new Date(msg.createdAt).toLocaleDateString("en-IN")}
                    </span>
                  </div>
                  <p className="text-xs text-[#555] font-medium">
                    From: <strong>{msg.name}</strong> ({msg.phone}
                    {msg.email ? ` • ${msg.email}` : ""})
                  </p>
                  <p className="text-sm text-[#333] whitespace-pre-line">
                    {msg.message}
                  </p>
                </div>

                {(canUpdate || canDelete) && (
                  <div className="flex items-center gap-1.5 shrink-0">
                    {loadingId === msg.id ? (
                      <Loader2 size={16} className="animate-spin text-[#8B1E1E]" />
                    ) : (
                      <>
                        {canUpdate && msg.status === "UNREAD" && (
                          <button
                            type="button"
                            onClick={() => handleStatusChange(msg.id, "READ")}
                            className="inline-flex items-center gap-1 rounded border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700 hover:bg-blue-100"
                          >
                            <Eye size={12} /> Mark Read
                          </button>
                        )}
                        {canUpdate && msg.status !== "RESOLVED" && (
                          <button
                            type="button"
                            onClick={() =>
                              handleStatusChange(msg.id, "RESOLVED")
                            }
                            className="inline-flex items-center gap-1 rounded bg-emerald-700 px-2.5 py-1 text-xs font-semibold text-white hover:bg-emerald-800"
                          >
                            <CheckCircle2 size={12} /> Resolve
                          </button>
                        )}
                        {canDelete && (
                          <button
                            type="button"
                            onClick={() => handleDelete(msg.id)}
                            className="rounded p-1.5 text-red-600 hover:bg-red-50"
                            title="Delete Inquiry"
                          >
                            <Trash2 size={15} />
                          </button>
                        )}
                      </>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
