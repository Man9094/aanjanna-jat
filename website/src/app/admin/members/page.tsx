import { cookies } from "next/headers";
import { requireAdmin, getBackendInternalUrl } from "@/services/admin-session";
import Link from "next/link";
import {
  Users,
  Search,
  ChevronLeft,
  ChevronRight,
  Download,
  Filter,
  X,
  User,
  CheckCircle2,
  Clock,
  AlertCircle,
} from "lucide-react";
import { Member } from "@/services/member.service";
import { anjanaChaudharyGotras } from "@/data/gotras";

const ITEMS_PER_PAGE = 20;

const statusBadge: Record<
  string,
  { bg: string; text: string; label: string; icon: typeof CheckCircle2 }
> = {
  PENDING: {
    bg: "bg-amber-100 border-amber-300",
    text: "text-amber-800",
    label: "Pending Review",
    icon: Clock,
  },
  APPROVED: {
    bg: "bg-emerald-100 border-emerald-300",
    text: "text-emerald-800",
    label: "Approved",
    icon: CheckCircle2,
  },
  REJECTED: {
    bg: "bg-red-100 border-red-300",
    text: "text-red-800",
    label: "Rejected",
    icon: AlertCircle,
  },
};

export default async function AdminMembersPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  await requireAdmin("VIEWER");

  const params = await searchParams;
  const status = typeof params.status === "string" ? params.status : undefined;
  const search = typeof params.search === "string" ? params.search : undefined;
  const gotra = typeof params.gotra === "string" ? params.gotra : undefined;
  const district = typeof params.district === "string" ? params.district : undefined;
  const page = Math.max(1, parseInt(typeof params.page === "string" ? params.page : "1", 10));

  const cookieStore = await cookies();
  const sessionToken = cookieStore.get("admin_session")?.value;
  const apiUrl = getBackendInternalUrl();

  let members: Member[] = [];
  let total = 0;
  let totalPages = 1;

  try {
    const query = new URLSearchParams();
    if (status) query.set("status", status);
    if (search) query.set("search", search);
    if (gotra) query.set("gotra", gotra);
    if (district) query.set("district", district);
    query.set("page", String(page));
    query.set("limit", String(ITEMS_PER_PAGE));

    const res = await fetch(`${apiUrl}/api/members?${query.toString()}`, {
      headers: {
        Cookie: `admin_session=${sessionToken}`,
        Authorization: `Bearer ${sessionToken}`,
      },
      cache: "no-store",
    });

    if (res.ok) {
      const json = await res.json();
      members = json.data?.members || [];
      total = json.data?.total || 0;
      totalPages = json.data?.totalPages || 1;
    }
  } catch (err) {
    console.error("Failed to fetch members from backend API:", err);
  }

  // Build Export CSV URL
  const exportQuery = new URLSearchParams();
  if (status) exportQuery.set("status", status);
  if (search) exportQuery.set("search", search);
  if (gotra) exportQuery.set("gotra", gotra);
  if (district) exportQuery.set("district", district);
  const exportUrl = `/api/members/export?${exportQuery.toString()}`;

  // Helper to preserve filters when navigating pagination or tabs
  function buildUrl(overrides: Record<string, string | undefined>) {
    const p = new URLSearchParams();
    const finalStatus = overrides.status !== undefined ? overrides.status : status;
    const finalSearch = overrides.search !== undefined ? overrides.search : search;
    const finalGotra = overrides.gotra !== undefined ? overrides.gotra : gotra;
    const finalDistrict = overrides.district !== undefined ? overrides.district : district;
    const finalPage = overrides.page || (overrides.status !== undefined ? "1" : String(page));

    if (finalStatus) p.set("status", finalStatus);
    if (finalSearch) p.set("search", finalSearch);
    if (finalGotra) p.set("gotra", finalGotra);
    if (finalDistrict) p.set("district", finalDistrict);
    if (finalPage && finalPage !== "1") p.set("page", finalPage);

    const qs = p.toString();
    return `/admin/members${qs ? `?${qs}` : ""}`;
  }

  const hasActiveFilters = Boolean(status || search || gotra || district);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#1a1a1a]">Membership Applications</h1>
          <p className="mt-1 text-sm text-[#777]">
            {total} registered application{total !== 1 ? "s" : ""} in database
          </p>
        </div>

        {/* Action Button: Export Sanitized CSV */}
        <div className="flex items-center gap-3">
          <a
            href={exportUrl}
            download
            className="inline-flex items-center gap-2 rounded-lg bg-[#8B1E1E] px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-[#701818] transition-colors"
            title="Download full sanitized CSV spreadsheet"
          >
            <Download size={15} />
            <span>Export to CSV</span>
          </a>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="rounded-xl border border-[#E5DDD3] bg-white p-4 shadow-sm space-y-4">
        {/* Top: Status Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F0ECE6] pb-3">
          <div className="flex flex-wrap gap-2">
            {[
              { key: undefined, label: "All Applications" },
              { key: "PENDING", label: "Pending Review" },
              { key: "APPROVED", label: "Approved Members" },
              { key: "REJECTED", label: "Rejected" },
            ].map((f) => (
              <Link
                key={f.key ?? "all"}
                href={buildUrl({ status: f.key, page: "1" })}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                  (f.key ?? undefined) === status
                    ? "bg-[#8B1E1E] text-white shadow-xs"
                    : "border border-[#E5DDD3] bg-white text-[#666] hover:border-[#8B1E1E]/30 hover:text-[#8B1E1E]"
                }`}
              >
                {f.label}
              </Link>
            ))}
          </div>

          {hasActiveFilters && (
            <Link
              href="/admin/members"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#8B1E1E] hover:underline"
            >
              <X size={14} />
              Reset All Filters
            </Link>
          )}
        </div>

        {/* Bottom: Search, Gotra, District Form */}
        <form action="/admin/members" method="GET" className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          {status && <input type="hidden" name="status" value={status} />}

          {/* Keyword Search */}
          <div className="sm:col-span-5 relative">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#aaa]" />
            <input
              type="text"
              name="search"
              defaultValue={search}
              placeholder="Search by name, ID, contact, village..."
              className="w-full rounded-lg border border-[#E5DDD3] bg-[#FAF9F7] pl-9 pr-4 py-2 text-xs text-[#1a1a1a] placeholder:text-[#aaa] focus:border-[#8B1E1E] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#8B1E1E]/20"
            />
          </div>

          {/* Gotra Filter Dropdown */}
          <div className="sm:col-span-3">
            <select
              name="gotra"
              defaultValue={gotra || ""}
              className="w-full rounded-lg border border-[#E5DDD3] bg-[#FAF9F7] px-3 py-2 text-xs text-[#1a1a1a] focus:border-[#8B1E1E] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#8B1E1E]/20"
            >
              <option value="">All Gotras (सभी गोत्र)</option>
              {anjanaChaudharyGotras.map((g) => (
                <option key={g.id} value={g.hi}>
                  {g.hi} ({g.en})
                </option>
              ))}
            </select>
          </div>

          {/* District Filter Input */}
          <div className="sm:col-span-3">
            <input
              type="text"
              name="district"
              defaultValue={district}
              placeholder="District (e.g. जोधपुर, बाड़मेर)"
              className="w-full rounded-lg border border-[#E5DDD3] bg-[#FAF9F7] px-3 py-2 text-xs text-[#1a1a1a] placeholder:text-[#aaa] focus:border-[#8B1E1E] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#8B1E1E]/20"
            />
          </div>

          {/* Filter Submit Button */}
          <div className="sm:col-span-1">
            <button
              type="submit"
              className="w-full h-full flex items-center justify-center rounded-lg bg-[#29211D] text-white hover:bg-black transition-colors py-2 text-xs font-semibold cursor-pointer"
              title="Apply Filters"
            >
              <Filter size={14} />
            </button>
          </div>
        </form>
      </div>

      {/* Members Table */}
      <div className="rounded-xl border border-[#E5DDD3] bg-white shadow-sm overflow-x-auto">
        {members.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <Users size={36} className="mx-auto mb-3 text-[#ccc]" />
            <p className="text-sm font-semibold text-[#666]">
              No membership applications match your criteria.
            </p>
            <p className="mt-1 text-xs text-[#999]">
              {hasActiveFilters
                ? "Try adjusting your search terms or clearing active filters."
                : "No applications have been submitted to the database yet."}
            </p>
            {hasActiveFilters && (
              <Link
                href="/admin/members"
                className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-[#E5DDD3] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#8B1E1E] hover:bg-[#FAF9F7]"
              >
                Clear Filters
              </Link>
            )}
          </div>
        ) : (
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#E5DDD3] bg-[#FAF9F7] text-[11px] font-bold uppercase text-[#777] tracking-wider">
                <th className="px-5 py-3.5">Applicant & Photo</th>
                <th className="px-5 py-3.5">Member ID</th>
                <th className="px-5 py-3.5">Gotra</th>
                <th className="px-5 py-3.5">Village / District</th>
                <th className="px-5 py-3.5 hidden md:table-cell">Contact</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 hidden lg:table-cell">Submitted</th>
                <th className="px-5 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0ECE6]">
              {members.map((member) => {
                const badge = statusBadge[member.status] ?? statusBadge.PENDING;
                const BadgeIcon = badge.icon;
                return (
                  <tr
                    key={member.id}
                    className="hover:bg-[#FAF9F7] transition-colors"
                  >
                    {/* Applicant & Photo Thumbnail */}
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-9 shrink-0 rounded overflow-hidden border border-[#D9A52B]/60 bg-[#FAF2E0] flex items-center justify-center">
                          {member.photoUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={member.photoUrl}
                              alt=""
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <User size={16} className="text-[#8B1E1E]/50" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <Link
                            href={`/admin/members/${member.id}`}
                            className="font-bold text-[#1a1a1a] hover:text-[#8B1E1E] transition-colors truncate block max-w-[180px]"
                          >
                            {member.name}
                          </Link>
                          <span className="text-[11px] text-[#888] block truncate max-w-[180px]">
                            {member.designation || "सक्रिय सदस्य"}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* Member ID */}
                    <td className="px-5 py-3.5 font-mono text-xs font-bold text-[#8B1E1E]">
                      {member.memberId}
                    </td>

                    {/* Gotra */}
                    <td className="px-5 py-3.5 text-xs font-medium text-[#29211D]">
                      {member.gotra}
                    </td>

                    {/* Village / District */}
                    <td className="px-5 py-3.5 text-xs text-[#555]">
                      <div>{member.village}</div>
                      <div className="text-[10px] text-[#999]">{member.district}</div>
                    </td>

                    {/* Contact */}
                    <td className="px-5 py-3.5 font-mono text-xs text-[#666] hidden md:table-cell">
                      {member.contact}
                    </td>

                    {/* Status Badge */}
                    <td className="px-5 py-3.5">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${badge.bg} ${badge.text}`}
                      >
                        <BadgeIcon size={11} />
                        {badge.label}
                      </span>
                    </td>

                    {/* Submitted Date */}
                    <td className="px-5 py-3.5 text-xs text-[#999] hidden lg:table-cell">
                      {new Date(member.createdAt).toLocaleDateString("en-IN", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>

                    {/* Action Link */}
                    <td className="px-5 py-3.5 text-right">
                      <Link
                        href={`/admin/members/${member.id}`}
                        className="inline-flex items-center justify-center rounded-md border border-[#E5DDD3] bg-white px-2.5 py-1 text-xs font-bold text-[#8B1E1E] hover:bg-[#8B1E1E] hover:text-white transition-colors"
                      >
                        Review →
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between pt-2">
          <p className="text-xs text-[#999]">
            Showing page {page} of {totalPages} ({total} total entries)
          </p>
          <div className="flex gap-2">
            {page > 1 && (
              <Link
                href={buildUrl({ page: String(page - 1) })}
                className="flex items-center gap-1 rounded-lg border border-[#E5DDD3] bg-white px-3 py-1.5 text-xs font-semibold text-[#666] hover:border-[#8B1E1E]/30 hover:text-[#8B1E1E] transition-colors"
              >
                <ChevronLeft size={14} />
                Previous
              </Link>
            )}
            {page < totalPages && (
              <Link
                href={buildUrl({ page: String(page + 1) })}
                className="flex items-center gap-1 rounded-lg border border-[#E5DDD3] bg-white px-3 py-1.5 text-xs font-semibold text-[#666] hover:border-[#8B1E1E]/30 hover:text-[#8B1E1E] transition-colors"
              >
                Next
                <ChevronRight size={14} />
              </Link>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
