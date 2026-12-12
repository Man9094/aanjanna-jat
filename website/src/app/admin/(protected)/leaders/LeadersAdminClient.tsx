"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Award, Users, Plus, Trash2, AlertCircle, Loader2 } from "lucide-react";
import {
  LeaderService,
  type ExecutiveMemberItem,
  type LeaderItem,
} from "@/services/leader.service";
import type { AdminRole } from "@/services/admin-session";
import AdminEmptyState from "@/components/admin/AdminEmptyState";

interface LeadersAdminClientProps {
  initialLeaders: LeaderItem[];
  initialExecutives: ExecutiveMemberItem[];
  adminRole: AdminRole;
}

export default function LeadersAdminClient({
  initialLeaders,
  initialExecutives,
  adminRole,
}: LeadersAdminClientProps) {
  const router = useRouter();
  const [tab, setTab] = useState<"leaders" | "executives">("leaders");
  const [showLeaderModal, setShowLeaderModal] = useState(false);
  const [showExecModal, setShowExecModal] = useState(false);

  const [leaderForm, setLeaderForm] = useState({
    name: "",
    nameHi: "",
    designation: "",
    designationHi: "",
    bio: "",
    category: "national" as LeaderItem["category"],
    email: "",
    image: "",
  });

  const [execForm, setExecForm] = useState({
    name: "",
    nameHi: "",
    designation: "",
    designationHi: "",
    state: "rajasthan" as ExecutiveMemberItem["state"],
    district: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const canModify = adminRole === "ADMIN" || adminRole === "SUPER_ADMIN";

  const handleAddLeader = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canModify || loading) return;
    setLoading(true);
    setError(null);
    try {
      await LeaderService.createLeader({
        name: leaderForm.name.trim(),
        nameHi: leaderForm.nameHi.trim(),
        designation: leaderForm.designation.trim(),
        designationHi: leaderForm.designationHi.trim(),
        bio: leaderForm.bio.trim(),
        category: leaderForm.category,
        email: leaderForm.email.trim() || undefined,
        image: leaderForm.image.trim() || undefined,
      });
      setSuccessMsg("Leader added to public directory.");
      setShowLeaderModal(false);
      setLeaderForm({
        name: "",
        nameHi: "",
        designation: "",
        designationHi: "",
        bio: "",
        category: "national",
        email: "",
        image: "",
      });
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to add leader.");
    } finally {
      setLoading(false);
    }
  };

  const handleAddExec = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canModify || loading) return;
    setLoading(true);
    setError(null);
    try {
      await LeaderService.createExecutive({
        name: execForm.name.trim(),
        nameHi: execForm.nameHi.trim(),
        designation: execForm.designation.trim(),
        designationHi: execForm.designationHi.trim(),
        state: execForm.state,
        district: execForm.district.trim(),
      });
      setSuccessMsg("State executive member added.");
      setShowExecModal(false);
      setExecForm({
        name: "",
        nameHi: "",
        designation: "",
        designationHi: "",
        state: "rajasthan",
        district: "",
      });
      router.refresh();
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Failed to add executive member."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteLeader = async (id: string) => {
    if (!canModify || !confirm("Remove this leader?")) return;
    await LeaderService.deleteLeader(id);
    router.refresh();
  };

  const handleDeleteExec = async (id: string) => {
    if (!canModify || !confirm("Remove this state executive member?")) return;
    await LeaderService.deleteExecutive(id);
    router.refresh();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#1a1a1a]">
            Leadership &amp; State Executives
          </h1>
          <p className="mt-1 text-sm text-[#777]">
            Manage National/Wing Leadership (/leadership) and State Executive
            Councils (/community-members).
          </p>
        </div>
        {canModify && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowLeaderModal(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#8B1E1E] px-4 py-2 text-sm font-semibold text-white hover:bg-[#6B1515]"
            >
              <Plus size={16} /> Add Leader
            </button>
            <button
              type="button"
              onClick={() => setShowExecModal(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5DDD3] bg-white px-4 py-2 text-sm font-semibold text-[#1a1a1a] hover:border-[#8B1E1E]"
            >
              <Plus size={16} /> Add State Executive
            </button>
          </div>
        )}
      </div>

      {successMsg && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          {successMsg}
        </div>
      )}
      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          <AlertCircle size={16} />
          <span>{error}</span>
        </div>
      )}

      <div className="flex border-b border-[#E5DDD3]">
        <button
          type="button"
          onClick={() => setTab("leaders")}
          className={`flex items-center gap-2 border-b-2 px-5 py-3 text-sm font-semibold ${
            tab === "leaders"
              ? "border-[#8B1E1E] text-[#8B1E1E]"
              : "border-transparent text-[#777]"
          }`}
        >
          <Award size={17} /> Leadership Wings ({initialLeaders.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("executives")}
          className={`flex items-center gap-2 border-b-2 px-5 py-3 text-sm font-semibold ${
            tab === "executives"
              ? "border-[#8B1E1E] text-[#8B1E1E]"
              : "border-transparent text-[#777]"
          }`}
        >
          <Users size={17} /> State Executives ({initialExecutives.length})
        </button>
      </div>

      {tab === "leaders" ? (
        <div className="rounded-xl border border-[#E5DDD3] bg-white shadow-sm overflow-x-auto">
          {initialLeaders.length === 0 ? (
            <AdminEmptyState
              icon={Award}
              title="No leadership members added yet"
              titleHi="कोई पदाधिकारी सूचीबद्ध नहीं है"
              description="Click 'Add Leader' to publish verified office bearers."
            />
          ) : (
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#E5DDD3] text-[11px] font-semibold uppercase text-[#999]">
                  <th className="px-5 py-3">Name</th>
                  <th className="px-5 py-3">Designation</th>
                  <th className="px-5 py-3">Wing</th>
                  {canModify && <th className="px-5 py-3 text-right">Actions</th>}
                </tr>
              </thead>
              <tbody>
                {initialLeaders.map((l) => (
                  <tr
                    key={l.id}
                    className="border-b border-[#F0ECE6] last:border-0"
                  >
                    <td className="px-5 py-3">
                      <p className="font-semibold text-[#1a1a1a]">{l.name}</p>
                      <p className="text-xs text-[#777]">{l.nameHi}</p>
                    </td>
                    <td className="px-5 py-3 text-xs text-[#555]">
                      <p className="font-semibold text-[#8B1E1E]">
                        {l.designation}
                      </p>
                      <p>{l.designationHi}</p>
                    </td>
                    <td className="px-5 py-3 text-xs uppercase font-bold text-[#666]">
                      {l.category}
                    </td>
                    {canModify && (
                      <td className="px-5 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => handleDeleteLeader(l.id)}
                          className="rounded p-1.5 text-red-600 hover:bg-red-50"
                        >
                          <Trash2 size={15} />
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      ) : (
        <div className="rounded-xl border border-[#E5DDD3] bg-white shadow-sm overflow-x-auto">
          {initialExecutives.length === 0 ? (
            <AdminEmptyState
              icon={Users}
              title="No state executive members added yet"
              titleHi="कोई प्रदेश कार्यकारिणी सदस्य नहीं है"
              description="Click 'Add State Executive' to populate Gujarat, MP, and Rajasthan committees."
            />
          ) : (
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#E5DDD3] text-[11px] font-semibold uppercase text-[#999]">
                  <th className="px-5 py-3">Name</th>
                  <th className="px-5 py-3">Designation</th>
                  <th className="px-5 py-3">State &amp; District</th>
                  {canModify && <th className="px-5 py-3 text-right">Actions</th>}
                </tr>
              </thead>
              <tbody>
                {initialExecutives.map((ex) => (
                  <tr
                    key={ex.id}
                    className="border-b border-[#F0ECE6] last:border-0"
                  >
                    <td className="px-5 py-3">
                      <p className="font-semibold text-[#1a1a1a]">{ex.name}</p>
                      <p className="text-xs text-[#777]">{ex.nameHi}</p>
                    </td>
                    <td className="px-5 py-3 text-xs text-[#555]">
                      {ex.designation} ({ex.designationHi})
                    </td>
                    <td className="px-5 py-3 text-xs uppercase font-semibold text-[#666]">
                      {ex.state} • {ex.district}
                    </td>
                    {canModify && (
                      <td className="px-5 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => handleDeleteExec(ex.id)}
                          className="rounded p-1.5 text-red-600 hover:bg-red-50"
                        >
                          <Trash2 size={15} />
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* Add Leader Modal */}
      {showLeaderModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-xl border border-[#E5DDD3] bg-white p-6 shadow-xl">
            <h3 className="text-lg font-bold text-[#1a1a1a]">
              Add Leadership Office Bearer
            </h3>
            <form onSubmit={handleAddLeader} className="mt-4 space-y-3">
              <div className="grid grid-cols-2 gap-2.5">
                <input
                  type="text"
                  required
                  placeholder="Name (EN) *"
                  value={leaderForm.name}
                  onChange={(e) =>
                    setLeaderForm({ ...leaderForm, name: e.target.value })
                  }
                  className="rounded-lg border border-[#E5DDD3] bg-[#FAF9F7] px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  required
                  placeholder="नाम (हिंदी) *"
                  value={leaderForm.nameHi}
                  onChange={(e) =>
                    setLeaderForm({ ...leaderForm, nameHi: e.target.value })
                  }
                  className="rounded-lg border border-[#E5DDD3] bg-[#FAF9F7] px-3 py-2 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <input
                  type="text"
                  required
                  placeholder="Designation (EN) *"
                  value={leaderForm.designation}
                  onChange={(e) =>
                    setLeaderForm({
                      ...leaderForm,
                      designation: e.target.value,
                    })
                  }
                  className="rounded-lg border border-[#E5DDD3] bg-[#FAF9F7] px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  required
                  placeholder="पदनाम (हिंदी) *"
                  value={leaderForm.designationHi}
                  onChange={(e) =>
                    setLeaderForm({
                      ...leaderForm,
                      designationHi: e.target.value,
                    })
                  }
                  className="rounded-lg border border-[#E5DDD3] bg-[#FAF9F7] px-3 py-2 text-sm"
                />
              </div>
              <select
                value={leaderForm.category}
                onChange={(e) =>
                  setLeaderForm({
                    ...leaderForm,
                    category: e.target.value as LeaderItem["category"],
                  })
                }
                className="w-full rounded-lg border border-[#E5DDD3] bg-[#FAF9F7] px-3 py-2 text-sm"
              >
                <option value="national">National Committee</option>
                <option value="youth">Youth Wing</option>
                <option value="women">Women Wing</option>
                <option value="district">State Representatives</option>
              </select>
              <textarea
                required
                rows={3}
                placeholder="Short Bio / Responsibilities *"
                value={leaderForm.bio}
                onChange={(e) =>
                  setLeaderForm({ ...leaderForm, bio: e.target.value })
                }
                className="w-full rounded-lg border border-[#E5DDD3] bg-[#FAF9F7] px-3 py-2 text-sm"
              />
              <input
                type="text"
                placeholder="Photo URL (Optional)"
                value={leaderForm.image}
                onChange={(e) =>
                  setLeaderForm({ ...leaderForm, image: e.target.value })
                }
                className="w-full rounded-lg border border-[#E5DDD3] bg-[#FAF9F7] px-3 py-2 text-sm"
              />
              <div className="flex gap-2 pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 rounded-lg bg-[#8B1E1E] py-2.5 text-sm font-semibold text-white disabled:opacity-50"
                >
                  {loading ? (
                    <Loader2 size={16} className="mx-auto animate-spin" />
                  ) : (
                    "Save Leader"
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setShowLeaderModal(false)}
                  className="rounded-lg border border-[#E5DDD3] px-4 py-2.5 text-sm font-semibold text-[#666]"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Executive Modal */}
      {showExecModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-xl border border-[#E5DDD3] bg-white p-6 shadow-xl">
            <h3 className="text-lg font-bold text-[#1a1a1a]">
              Add State Executive Member
            </h3>
            <form onSubmit={handleAddExec} className="mt-4 space-y-3">
              <div className="grid grid-cols-2 gap-2.5">
                <input
                  type="text"
                  required
                  placeholder="Name (EN) *"
                  value={execForm.name}
                  onChange={(e) =>
                    setExecForm({ ...execForm, name: e.target.value })
                  }
                  className="rounded-lg border border-[#E5DDD3] bg-[#FAF9F7] px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  required
                  placeholder="नाम (हिंदी) *"
                  value={execForm.nameHi}
                  onChange={(e) =>
                    setExecForm({ ...execForm, nameHi: e.target.value })
                  }
                  className="rounded-lg border border-[#E5DDD3] bg-[#FAF9F7] px-3 py-2 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <input
                  type="text"
                  required
                  placeholder="Designation (EN) *"
                  value={execForm.designation}
                  onChange={(e) =>
                    setExecForm({ ...execForm, designation: e.target.value })
                  }
                  className="rounded-lg border border-[#E5DDD3] bg-[#FAF9F7] px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  required
                  placeholder="पदनाम (हिंदी) *"
                  value={execForm.designationHi}
                  onChange={(e) =>
                    setExecForm({ ...execForm, designationHi: e.target.value })
                  }
                  className="rounded-lg border border-[#E5DDD3] bg-[#FAF9F7] px-3 py-2 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <select
                  value={execForm.state}
                  onChange={(e) =>
                    setExecForm({
                      ...execForm,
                      state: e.target.value as ExecutiveMemberItem["state"],
                    })
                  }
                  className="rounded-lg border border-[#E5DDD3] bg-[#FAF9F7] px-3 py-2 text-sm"
                >
                  <option value="rajasthan">Rajasthan</option>
                  <option value="gujarat">Gujarat</option>
                  <option value="mp">Madhya Pradesh</option>
                </select>
                <input
                  type="text"
                  required
                  placeholder="District *"
                  value={execForm.district}
                  onChange={(e) =>
                    setExecForm({ ...execForm, district: e.target.value })
                  }
                  className="rounded-lg border border-[#E5DDD3] bg-[#FAF9F7] px-3 py-2 text-sm"
                />
              </div>
              <div className="flex gap-2 pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 rounded-lg bg-[#8B1E1E] py-2.5 text-sm font-semibold text-white disabled:opacity-50"
                >
                  {loading ? (
                    <Loader2 size={16} className="mx-auto animate-spin" />
                  ) : (
                    "Save Executive"
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setShowExecModal(false)}
                  className="rounded-lg border border-[#E5DDD3] px-4 py-2.5 text-sm font-semibold text-[#666]"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
