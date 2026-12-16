import { cookies } from "next/headers";
import { requireAdmin, hasRole, getBackendInternalUrl } from "@/services/admin-session";
import { notFound } from "next/navigation";
import Link from "next/link";
import MemberActions from "./MemberActions";
import {
  ArrowLeft,
  User,
  MapPin,
  Phone,
  Droplets,
  Calendar,
  Briefcase,
  Award,
  ShieldCheck,
  CheckCircle2,
  Clock,
  AlertCircle,
  FileText,
  CreditCard,
} from "lucide-react";
import { Member } from "@/services/member.service";

export default async function MemberDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const admin = await requireAdmin("VIEWER");
  const { id } = await params;

  // Validate ID format — reject garbage
  if (!id || id.length < 5 || id.length > 50) {
    notFound();
  }

  const cookieStore = await cookies();
  const sessionToken = cookieStore.get("admin_session")?.value;
  const apiUrl = getBackendInternalUrl();

  let member: Member | null = null;

  try {
    const res = await fetch(`${apiUrl}/api/members/${id}`, {
      headers: {
        Cookie: `admin_session=${sessionToken}`,
        Authorization: `Bearer ${sessionToken}`,
      },
      cache: "no-store",
    });

    if (res.ok) {
      const json = await res.json();
      member = json.data?.member || null;
    }
  } catch (err) {
    console.error("Failed to fetch member detail from backend:", err);
  }

  if (!member) {
    notFound();
  }

  const canModify = hasRole(admin.role, "ADMIN");

  const statusStyles: Record<
    string,
    { badge: string; icon: typeof CheckCircle2; label: string }
  > = {
    PENDING: {
      badge: "bg-amber-100 text-amber-800 border-amber-300",
      icon: Clock,
      label: "Pending Review / सत्यापन लंबित",
    },
    APPROVED: {
      badge: "bg-emerald-100 text-emerald-800 border-emerald-300",
      icon: ShieldCheck,
      label: "Approved & Active / स्वीकृत सदस्य",
    },
    REJECTED: {
      badge: "bg-red-100 text-red-800 border-red-300",
      icon: AlertCircle,
      label: "Rejected / अस्वीकृत",
    },
  };

  const currentStatusMeta = statusStyles[member.status] || statusStyles.PENDING;
  const StatusIcon = currentStatusMeta.icon;

  const infoFields = [
    { icon: User, label: "Full Name / पूरा नाम", value: member.name },
    { icon: User, label: "Father/Spouse / पिता/पति", value: member.fatherOrSpouse || "—" },
    { icon: Award, label: "Designation / पद", value: member.designation || "सक्रिय सदस्य" },
    { icon: User, label: "Gotra / गोत्र", value: member.gotra },
    { icon: MapPin, label: "Village / गाँव", value: member.village },
    { icon: MapPin, label: "District / जिला", value: member.district },
    { icon: MapPin, label: "State / राज्य", value: member.state },
    { icon: Briefcase, label: "Occupation / व्यवसाय", value: member.occupation || "—" },
    { icon: Droplets, label: "Blood Group / रक्त समूह", value: member.bloodGroup || "—" },
    { icon: Phone, label: "Contact / मोबाइल", value: member.contact },
    {
      icon: Calendar,
      label: "Applied On / आवेदन दिनांक",
      value: new Date(member.createdAt).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "long",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Back Navigation */}
      <Link
        href="/admin/members"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#777] hover:text-[#8B1E1E] transition-colors"
      >
        <ArrowLeft size={16} />
        Back to Member Applications
      </Link>

      {/* Header Banner */}
      <div className="rounded-xl border border-[#E5DDD3] bg-white p-6 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-start gap-4">
          {/* Passport Photo Thumbnail */}
          <div className="relative h-20 w-16 sm:h-24 sm:w-20 shrink-0 overflow-hidden rounded-lg border-2 border-[#D9A52B] bg-[#FAF2E0] shadow-sm flex items-center justify-center">
            {member.photoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={member.photoUrl}
                alt={member.name}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex flex-col items-center justify-center text-center p-1 text-[#8B1E1E]">
                <User size={28} className="opacity-60" />
                <span className="text-[9px] font-semibold mt-1 uppercase text-[#999]">No Photo</span>
              </div>
            )}
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-2xl font-bold text-[#1a1a1a]">{member.name}</h1>
              <span
                className={`inline-flex items-center gap-1 rounded-full border px-3 py-0.5 text-xs font-semibold ${currentStatusMeta.badge}`}
              >
                <StatusIcon size={13} />
                {currentStatusMeta.label}
              </span>
            </div>
            <p className="mt-1 font-mono text-sm font-bold text-[#8B1E1E]">
              {member.memberId}
            </p>
            <p className="text-xs text-[#777] mt-0.5">
              {member.designation || "सक्रिय सदस्य"} • {member.gotra} • {member.village}, {member.district}
            </p>
          </div>
        </div>

        {/* Quick status indicator */}
        <div className="text-right sm:border-l sm:border-[#F0ECE6] sm:pl-6">
          <p className="text-xs font-semibold text-[#999] uppercase tracking-wide">
            Application Status
          </p>
          <p className="text-base font-bold text-[#1a1a1a] mt-0.5">
            {member.status}
          </p>
          {member.reviewedAt && (
            <p className="text-xs text-[#888] mt-0.5">
              Reviewed on {new Date(member.reviewedAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}
            </p>
          )}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Member Information Details */}
        <div className="lg:col-span-2 space-y-6">
          <div className="rounded-xl border border-[#E5DDD3] bg-white shadow-sm overflow-hidden">
            <div className="border-b border-[#E5DDD3] px-5 py-4 bg-[#FAF9F7] flex items-center justify-between">
              <div>
                <h2 className="text-sm font-bold text-[#1a1a1a]">Submitted Application Details</h2>
                <p className="text-xs text-[#999]">Official applicant data verified under server authority</p>
              </div>
              <span className="text-xs font-mono font-bold text-[#8B1E1E] bg-white px-2.5 py-1 rounded border border-[#E5DDD3]">
                ID: {member.memberId}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:gap-x-4 sm:gap-y-0 p-2 sm:p-4">
              {infoFields.map((field) => (
                <div
                  key={field.label}
                  className="flex items-start gap-3 p-3 rounded-lg hover:bg-[#FAF9F7]/60 transition-colors"
                >
                  <field.icon
                    size={16}
                    className="mt-0.5 shrink-0 text-[#8B1E1E]/70"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-semibold text-[#999] uppercase tracking-wide">
                      {field.label}
                    </p>
                    <p className="mt-0.5 text-sm font-medium text-[#1a1a1a] break-words">
                      {field.value}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Internal Private Notes Display */}
          {member.adminNote && (
            <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-5 shadow-sm">
              <div className="flex items-center gap-2 text-amber-900 font-semibold text-xs uppercase tracking-wider mb-2">
                <FileText size={15} />
                <span>Existing Internal Admin Note (निजी प्रशासनिक टिप्पणी)</span>
              </div>
              <p className="text-sm text-[#333] whitespace-pre-wrap bg-white/80 p-3 rounded-lg border border-amber-200/60 font-sans">
                {member.adminNote}
              </p>
            </div>
          )}

          {/* Official Card Preview Section for Approved Members */}
          {member.status === "APPROVED" && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/30 p-5 shadow-sm">
              <div className="flex items-center justify-between pb-3 border-b border-emerald-200/60 mb-4">
                <div className="flex items-center gap-2">
                  <ShieldCheck size={20} className="text-emerald-700" />
                  <div>
                    <h3 className="text-sm font-bold text-emerald-950">
                      Official Membership Badge Activated
                    </h3>
                    <p className="text-xs text-emerald-800">
                      This member is verified and entitled to the official digital identity card.
                    </p>
                  </div>
                </div>
                <Link
                  href="/membership"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-700 text-white text-xs font-bold hover:bg-emerald-800 transition-colors shadow-2xs"
                >
                  <CreditCard size={14} />
                  Public Badge Portal
                </Link>
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-4 bg-white p-4 rounded-lg border border-emerald-200/80">
                <div className="h-28 w-20 shrink-0 rounded-md border border-[#D9A52B] bg-[#FFF9EC] p-2 flex flex-col justify-between items-center shadow-xs">
                  <div className="text-[6px] font-bold text-[#B52A12] text-center leading-tight">
                    आँजणा जाट महासभा
                  </div>
                  <div className="h-10 w-8 rounded overflow-hidden bg-slate-200 border border-[#D9A52B]">
                    {member.photoUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={member.photoUrl} alt="" className="h-full w-full object-cover" />
                    ) : (
                      <User size={14} className="m-auto text-slate-400" />
                    )}
                  </div>
                  <div className="text-[5px] font-mono font-bold text-[#29211D]">
                    {member.memberId}
                  </div>
                </div>

                <div className="text-xs space-y-1">
                  <p className="font-bold text-[#1a1a1a]">Official Vertical Lanyard Badge Ready</p>
                  <p className="text-[#666]">
                    Credential ID: <span className="font-mono font-bold text-[#8B1E1E]">{member.memberId}</span>
                  </p>
                  <p className="text-[#666]">
                    Holder: <strong className="text-[#29211D]">{member.name}</strong> ({member.designation || "सक्रिय सदस्य"})
                  </p>
                  <p className="text-emerald-700 text-[11px] font-medium flex items-center gap-1">
                    <CheckCircle2 size={13} />
                    Valid for all official community events and general assembly.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Actions Panel */}
        <div className="space-y-4">
          {/* Review Info Card */}
          {member.reviewedAt && (
            <div className="rounded-xl border border-[#E5DDD3] bg-white p-5 shadow-sm">
              <h3 className="text-xs font-bold text-[#999] uppercase tracking-wide">
                Audit Review Trail
              </h3>
              <div className="mt-3 space-y-2 text-sm">
                <p>
                  <span className="text-[#999]">Reviewed:</span>{" "}
                  <span className="font-medium text-[#1a1a1a]">
                    {new Date(member.reviewedAt).toLocaleDateString("en-IN", {
                      day: "2-digit",
                      month: "long",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </p>
                {member.reviewNote && (
                  <div>
                    <span className="text-[#999] text-xs uppercase font-semibold">Review Decision Note:</span>
                    <p className="mt-1 text-[#1a1a1a] bg-[#FAF9F7] p-2.5 rounded border border-[#E5DDD3] text-xs">
                      {member.reviewNote}
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Action Buttons & Status Controller */}
          {canModify && (
            <MemberActions
              memberId={member.id}
              memberName={member.name}
              currentStatus={member.status}
              initialAdminNote={member.adminNote || ""}
              initialReviewNote={member.reviewNote || ""}
            />
          )}
        </div>
      </div>
    </div>
  );
}
