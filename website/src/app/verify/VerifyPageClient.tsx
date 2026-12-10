"use client";

import React, { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ShieldCheck,
  Clock,
  Search,
  User,
  MapPin,
  Award,
  Calendar,
  ArrowRight,
  Loader2,
} from "lucide-react";
import PageHero from "@/components/shared/PageHero";
import { MemberService, type Member } from "@/services/member.service";
import { useLanguage } from "@/context/LanguageContext";

export default function VerifyPageClient() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { t } = useLanguage();

  const initialId = searchParams.get("id")?.trim() || "";
  const qrName = searchParams.get("name")?.trim() || "";
  const qrGotra = searchParams.get("gotra")?.trim() || "";
  const qrVillage = searchParams.get("village")?.trim() || "";
  const qrDistrict = searchParams.get("district")?.trim() || "";
  const qrDesig = searchParams.get("desig")?.trim() || "";

  const [queryId, setQueryId] = useState(initialId);
  const [loading, setLoading] = useState(Boolean(initialId));
  const [verifiedCard, setVerifiedCard] = useState<Partial<Member> | null>(
    null
  );
  const [notVerifiedId, setNotVerifiedId] = useState<string | null>(null);

  const runVerification = async (targetId: string) => {
    const clean = targetId.trim().toUpperCase();
    if (!clean) return;
    setLoading(true);
    setVerifiedCard(null);
    setNotVerifiedId(null);

    try {
      const res = await MemberService.verifyOfficialCard(clean);
      if (res?.data?.verified && res.data.card) {
        setVerifiedCard(res.data.card);
      } else {
        setNotVerifiedId(clean);
      }
    } catch {
      setNotVerifiedId(clean);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialId) {
      setQueryId(initialId);
      void runVerification(initialId);
    }
  }, [initialId]);

  const handleManualVerify = (e: React.FormEvent) => {
    e.preventDefault();
    if (!queryId.trim()) return;
    const clean = queryId.trim().toUpperCase();
    router.replace(`/verify?id=${encodeURIComponent(clean)}`);
    void runVerification(clean);
  };

  return (
    <>
      <PageHero
        title={t({
          en: "Official ID Card Verification",
          hi: "आधिकारिक पहचान-पत्र सत्यापन",
          gu: "સત્તાવાર ઓળખપત્ર ચકાસણી",
        })}
        titleHi="आँजणा जाट महासभा"
        subtitle={t({
          en: "Verify any Anjana Jat Mahasabha Membership Badge via QR scan or Member ID number.",
          hi: "क्यूआर कोड स्कैन या सदस्य क्रमांक द्वारा आँजणा जाट महासभा पहचान-पत्र की प्रामाणिकता जाँचें।",
          gu: "QR સ્કેન અથવા સભ્ય નંબર દ્વારા આંજણા જાટ મહાસભા ઓળખપત્રની ચકાસણી કરો.",
        })}
        breadcrumbs={[
          { label: t("navHome"), href: "/" },
          { label: t("navMembership"), href: "/membership" },
          {
            label: t({ en: "Verify ID", hi: "सत्यापन", gu: "ચકાસણી" }),
            href: "/verify",
          },
        ]}
      />

      <section className="bg-[#FFF9EC] py-12 md:py-16 min-h-[65vh] text-[#29211D]">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 space-y-8">
          {/* Search / Lookup Bar */}
          <form
            onSubmit={handleManualVerify}
            className="bg-white rounded-2xl border border-[#D9A52B]/50 p-5 sm:p-6 shadow-xs"
          >
            <label
              htmlFor="verify-member-id"
              className="block text-xs font-bold uppercase tracking-wider text-[#B52A12] mb-2"
            >
              {t({
                en: "Enter Official Member ID",
                hi: "सदस्य क्रमांक दर्ज करें",
                gu: "સભ્ય ક્રમાંક દાખલ કરો",
              })}
            </label>
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search
                  size={16}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#5C4E46]"
                />
                <input
                  id="verify-member-id"
                  type="text"
                  value={queryId}
                  onChange={(e) => setQueryId(e.target.value)}
                  placeholder="e.g. AJM-2026-0001"
                  className="w-full min-h-[44px] pl-10 pr-4 py-2.5 rounded-xl border border-[#29211D]/15 bg-[#FFF9EC]/50 font-mono text-sm font-semibold text-[#29211D] focus:border-[#B52A12] focus:outline-none focus:ring-2 focus:ring-[#B52A12]/20"
                />
              </div>
              <button
                type="submit"
                disabled={loading || !queryId.trim()}
                className="min-h-[44px] px-6 py-2.5 rounded-xl bg-[#B52A12] text-white text-sm font-bold border border-[#D9A52B] hover:bg-[#8F1F0B] transition-colors disabled:opacity-50 inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                {loading ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <ShieldCheck size={16} className="text-[#D9A52B]" />
                )}
                <span>
                  {t({
                    en: "Verify Record",
                    hi: "सत्यापित करें",
                    gu: "ચકાસો",
                  })}
                </span>
              </button>
            </div>
          </form>

          {/* Loading State */}
          {loading && (
            <div className="bg-white rounded-2xl border border-[#D9A52B]/40 p-10 text-center space-y-3">
              <Loader2
                size={32}
                className="animate-spin text-[#B52A12] mx-auto"
              />
              <p className="text-sm font-semibold text-[#5C4E46]">
                Checking central Mahasabha membership registry...
              </p>
            </div>
          )}

          {/* Verified Official Card Result */}
          {!loading && verifiedCard && (
            <div className="bg-white rounded-2xl border-2 border-emerald-600/70 shadow-md overflow-hidden">
              <div className="bg-emerald-700 px-6 py-4 text-white flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <ShieldCheck size={28} className="text-[#FAF2E0] shrink-0" />
                  <div>
                    <p className="text-xs uppercase tracking-widest font-bold text-emerald-100">
                      Official Registry Match
                    </p>
                    <h2 className="text-lg sm:text-xl font-bold">
                      Verified Active Member • सत्यापित सदस्य
                    </h2>
                  </div>
                </div>
                <span className="hidden sm:inline-block rounded-full bg-white/15 px-3 py-1 font-mono text-xs font-bold">
                  {verifiedCard.memberId}
                </span>
              </div>

              <div className="p-6 sm:p-8 flex flex-col sm:flex-row gap-6 items-start">
                <div className="w-28 h-36 rounded-xl bg-[#FAF2E0] border-2 border-[#D9A52B] flex items-center justify-center overflow-hidden shrink-0 mx-auto sm:mx-0">
                  {verifiedCard.photoUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={verifiedCard.photoUrl}
                      alt={verifiedCard.name || "Member"}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <User size={40} className="text-[#B52A12]/50" />
                  )}
                </div>

                <div className="flex-1 w-full space-y-4">
                  <div>
                    <p className="font-mono text-xs font-bold text-[#B52A12]">
                      {verifiedCard.memberId}
                    </p>
                    <h3 className="text-2xl font-bold text-[#29211D]">
                      {verifiedCard.name}
                    </h3>
                    {verifiedCard.fatherOrSpouse && (
                      <p className="text-xs text-[#5C4E46] mt-0.5">
                        S/o, D/o, W/o: {verifiedCard.fatherOrSpouse}
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-[#29211D]/10 text-sm">
                    <div className="flex items-start gap-2.5">
                      <Award
                        size={16}
                        className="text-[#B52A12] mt-0.5 shrink-0"
                      />
                      <div>
                        <p className="text-[11px] font-bold uppercase text-[#5C4E46]">
                          Designation &amp; Gotra
                        </p>
                        <p className="font-semibold text-[#29211D]">
                          {verifiedCard.designation || "सक्रिय सदस्य"} •{" "}
                          {verifiedCard.gotra}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-2.5">
                      <MapPin
                        size={16}
                        className="text-[#B52A12] mt-0.5 shrink-0"
                      />
                      <div>
                        <p className="text-[11px] font-bold uppercase text-[#5C4E46]">
                          Location
                        </p>
                        <p className="font-semibold text-[#29211D]">
                          {verifiedCard.village}, {verifiedCard.district} (
                          {verifiedCard.state})
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-2.5">
                      <Calendar
                        size={16}
                        className="text-[#B52A12] mt-0.5 shrink-0"
                      />
                      <div>
                        <p className="text-[11px] font-bold uppercase text-[#5C4E46]">
                          Approved On
                        </p>
                        <p className="font-semibold text-[#29211D]">
                          {verifiedCard.reviewedAt
                            ? new Date(
                                verifiedCard.reviewedAt
                              ).toLocaleDateString("en-IN", {
                                day: "2-digit",
                                month: "short",
                                year: "numeric",
                              })
                            : "Official Record"}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Pending / Unverified Notice */}
          {!loading && notVerifiedId && (
            <div className="bg-white rounded-2xl border-2 border-amber-500/70 shadow-sm overflow-hidden">
              <div className="bg-amber-600 px-6 py-4 text-white flex items-center gap-3">
                <Clock size={26} className="shrink-0" />
                <div>
                  <p className="text-xs uppercase tracking-widest font-bold text-amber-100">
                    Verification Status
                  </p>
                  <h2 className="text-lg font-bold">
                    Pending Official Approval or Record Not Found
                  </h2>
                </div>
              </div>

              <div className="p-6 space-y-4 text-sm text-[#5C4E46]">
                <p>
                  Member ID{" "}
                  <strong className="font-mono text-[#29211D]">
                    {notVerifiedId}
                  </strong>{" "}
                  is either awaiting administrative verification by the
                  Mahasabha committee or does not match an approved badge.
                </p>

                {qrName && (
                  <div className="rounded-xl bg-[#FAF2E0] border border-[#D9A52B]/50 p-4 space-y-1 text-xs">
                    <p className="font-bold text-[#B52A12] uppercase tracking-wider">
                      Details Encoded on Scanned Badge (Unverified)
                    </p>
                    <p>
                      <strong>Name:</strong> {qrName}
                    </p>
                    {qrGotra && (
                      <p>
                        <strong>Gotra:</strong> {qrGotra}
                      </p>
                    )}
                    {(qrVillage || qrDistrict) && (
                      <p>
                        <strong>Location:</strong>{" "}
                        {[qrVillage, qrDistrict].filter(Boolean).join(", ")}
                      </p>
                    )}
                    {qrDesig && (
                      <p>
                        <strong>Designation:</strong> {qrDesig}
                      </p>
                    )}
                  </div>
                )}

                <div className="pt-2">
                  <Link
                    href="/membership"
                    className="inline-flex items-center gap-2 text-xs font-bold text-[#B52A12] hover:underline"
                  >
                    Apply for Official Membership <ArrowRight size={14} />
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
