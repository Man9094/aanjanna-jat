"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Search,
  Mail,
  MapPin,
  UserPlus,
  Phone,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Droplets,
} from "lucide-react";
import PageHero from "@/components/shared/PageHero";
import SectionHeading from "@/components/shared/SectionHeading";
import {
  BloodDonorService,
  type BloodDonorItem,
  type BloodDonorStats,
} from "@/services/blood-donor.service";
import { useLanguage } from "@/context/LanguageContext";

const bloodGroups = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

const emergencyContacts = [
  {
    nameHi: "रक्तदान हेल्पलाइन",
    nameGu: "રક્તદાન હેલ્પલાઇન",
    nameEn: "Blood Bank Helpline",
    email: "bloodbank@aanjanajatmahasabha.org",
    available: "24/7",
  },
  {
    nameHi: "आपातकालीन समन्वयक",
    nameGu: "ઇમરજન્સી સંયોજક",
    nameEn: "Emergency Coordinator",
    email: "emergency@aanjanajatmahasabha.org",
    available: "24/7",
  },
  {
    nameHi: "जयपुर संभाग केंद्र",
    nameGu: "જયપુર કેન્દ્ર",
    nameEn: "Jaipur Chapter",
    email: "jaipur@aanjanajatmahasabha.org",
    available: "8 AM - 10 PM",
  },
  {
    nameHi: "अहमदाबाद संभाग केंद्र",
    nameGu: "અમદાવાદ કેન્દ્ર",
    nameEn: "Ahmedabad Chapter",
    email: "ahmedabad@aanjanajatmahasabha.org",
    available: "8 AM - 10 PM",
  },
];

export default function BloodDonationPage() {
  const { language } = useLanguage();
  const [selectedBg, setSelectedBg] = useState<string>("B+");
  const [searchLocation, setSearchLocation] = useState<string>("");
  const [donors, setDonors] = useState<BloodDonorItem[]>([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [searching, setSearching] = useState(false);
  const [stats, setStats] = useState<BloodDonorStats | null>(null);

  // Registration state
  const [regForm, setRegForm] = useState({
    name: "",
    phone: "",
    bloodGroup: "",
    city: "",
    state: "Rajasthan",
    gotra: "",
  });
  const [regLoading, setRegLoading] = useState(false);
  const [regSuccess, setRegSuccess] = useState<string | null>(null);
  const [regError, setRegError] = useState<string | null>(null);

  useEffect(() => {
    BloodDonorService.searchPublic()
      .then((res) => {
        if (res?.stats) setStats(res.stats);
      })
      .catch(() => {
        // Keep fallback UI if backend is offline
      });
  }, []);

  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setSearching(true);
    setHasSearched(true);
    try {
      const res = await BloodDonorService.searchPublic({
        bloodGroup: selectedBg || undefined,
        location: searchLocation.trim() || undefined,
      });
      setDonors(res?.donors || []);
      if (res?.stats) setStats(res.stats);
    } catch {
      setDonors([]);
    } finally {
      setSearching(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (regLoading) return;
    setRegLoading(true);
    setRegError(null);
    setRegSuccess(null);

    try {
      await BloodDonorService.register({
        name: regForm.name.trim(),
        phone: regForm.phone.trim(),
        bloodGroup: regForm.bloodGroup,
        city: regForm.city.trim(),
        district: regForm.city.trim(),
        state: regForm.state,
        gotra: regForm.gotra.trim() || undefined,
      });
      setRegSuccess(
        language === "hi"
          ? "रक्तदाता पंजीकरण सफल! समिति सत्यापन के पश्चात आपका नाम सार्वजनिक सूची में प्रदर्शित होगा।"
          : language === "gu"
          ? "રક્તદાતા નોંધણી સફળ! સમિતિ ચકાસણી બાદ તમારું નામ યાદીમાં દેખાશે."
          : "Registered as a donor! Your entry will appear publicly once verified by the Mahasabha committee."
      );
      setRegForm({
        name: "",
        phone: "",
        bloodGroup: "",
        city: "",
        state: "Rajasthan",
        gotra: "",
      });
    } catch (err: unknown) {
      setRegError(
        err instanceof Error
          ? err.message
          : "Unable to register right now. Please check your details."
      );
    } finally {
      setRegLoading(false);
    }
  };

  return (
    <>
      <PageHero
        title={
          language === "hi"
            ? "रक्तदान सेवा नेटवर्क"
            : language === "gu"
            ? "રક્તદાન સેવા નેટવર્ક"
            : "Blood Donation Network"
        }
        titleHi="आँजणा जाट महासभा रक्तदान पहल"
        subtitle={
          language === "hi"
            ? "रक्तदान महादान — जीवन रक्षा के पावन संकल्प के साथ समाज के रक्तदाता नेटवर्क से जुड़ें।"
            : language === "gu"
            ? "રક્તદાન મહાદાન — જીવન રક્ષાના સંકલ્પ સાથે સમાજના રક્તદાતા નેટવર્ક સાથે જોડાવો."
            : "Be a hero — donate blood, save lives. Join our community donor network."
        }
        breadcrumbs={[
          {
            label:
              language === "hi"
                ? "रक्तदान"
                : language === "gu"
                ? "રક્તદાન"
                : "Blood Donation",
            href: "/blood-donation",
          },
        ]}
      />

      {/* Stats */}
      <section className="py-12 bg-[#B52A12] border-b-2 border-[#D9A52B]">
        <div className="max-w-5xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-6 text-center text-white">
          {[
            {
              label:
                language === "hi"
                  ? "सत्यापित रक्तदाता"
                  : language === "gu"
                  ? "સત્યાપિત રક્તદાતાઓ"
                  : "Verified Donors",
              value: stats ? `${stats.totalApprovedDonors}` : "—",
            },
            {
              label:
                language === "hi"
                  ? "उपलब्ध सक्रिय डोनर्स"
                  : language === "gu"
                  ? "સક્રિય દાતાઓ"
                  : "Active Available",
              value: stats ? `${stats.activeDonors}` : "—",
            },
            {
              label:
                language === "hi"
                  ? "आच्छादित शहर / जिले"
                  : language === "gu"
                  ? "કવર કરેલા જિલ્લાઓ"
                  : "Cities Covered",
              value: stats ? `${stats.districtsCovered}` : "—",
            },
            {
              label:
                language === "hi"
                  ? "आपातकालीन हेल्पलाइन"
                  : language === "gu"
                  ? "આપાતકાલીન સેવા"
                  : "Emergency Support",
              value: "24×7",
            },
          ].map((stat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
            >
              <p className="text-3xl font-extrabold text-[#D9A52B]">
                {stat.value}
              </p>
              <p className="text-white/85 text-xs sm:text-sm mt-1">
                {stat.label}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Search & Register */}
      <section className="py-16 md:py-24 bg-[#FFF9EC]">
        <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-2 gap-8 items-start">
          {/* Search Blood */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="rounded-2xl bg-white border border-[#D9A52B]/40 p-6 md:p-8 shadow-xs space-y-6"
          >
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-[#FAF2E0] border border-[#D9A52B]/40 flex items-center justify-center text-[#B52A12]">
                <Search size={22} />
              </div>
              <div>
                <h3 className="text-lg font-bold text-[#29211D] font-display">
                  {language === "hi"
                    ? "रक्तदाता खोजें"
                    : language === "gu"
                    ? "રક્તદાતા શોધો"
                    : "Find Blood Donors"}
                </h3>
                <p className="text-xs text-[#5C4E46]">
                  {language === "hi"
                    ? "निकटतम उपलब्ध रक्तदाता की खोज करें"
                    : language === "gu"
                    ? "નજીકના ઉપલબ્ધ રક્તદાતાની શોધ કરો"
                    : "Search verified available donors in your region"}
                </p>
              </div>
            </div>

            <form onSubmit={handleSearch} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#29211D] mb-1.5">
                  {language === "hi"
                    ? "ब्लड ग्रुप चुनें"
                    : language === "gu"
                    ? "બ્લડ ગ્રુપ પસંદ કરો"
                    : "Select Blood Group"}
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {bloodGroups.map((bg) => (
                    <button
                      key={bg}
                      type="button"
                      onClick={() => setSelectedBg(bg)}
                      className={`min-h-[40px] py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                        selectedBg === bg
                          ? "bg-[#B52A12] text-white border border-[#D9A52B]"
                          : "bg-[#FAF2E0] text-[#29211D] border border-[#D9A52B]/30 hover:border-[#B52A12]"
                      }`}
                    >
                      {bg}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-[#29211D] mb-1.5">
                  {language === "hi"
                    ? "शहर अथवा जिला दर्ज करें"
                    : language === "gu"
                    ? "શહેર અથવા જિલ્લો દાખલ કરો"
                    : "Location / City"}
                </label>
                <div className="relative">
                  <MapPin
                    size={16}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-[#5C4E46]"
                  />
                  <input
                    type="text"
                    value={searchLocation}
                    onChange={(e) => setSearchLocation(e.target.value)}
                    placeholder={
                      language === "hi"
                        ? "उदा. जयपुर, जोधपुर, अहमदाबाद..."
                        : language === "gu"
                        ? "દા.ત. અમદાવાદ, પાલનપુર..."
                        : "e.g. Jaipur, Jodhpur, Ahmedabad..."
                    }
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#FAF2E0]/40 border border-[#29211D]/15 text-[#29211D] placeholder:text-[#5C4E46]/60 focus:outline-none focus:border-[#B52A12] text-xs sm:text-sm"
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={searching}
                className="w-full min-h-[44px] py-3 rounded-full bg-[#B52A12] text-white font-bold text-xs sm:text-sm border border-[#D9A52B] shadow-sm hover:bg-[#8F1F0B] transition-all cursor-pointer inline-flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {searching && <Loader2 size={15} className="animate-spin" />}
                {language === "hi"
                  ? "रक्तदाता खोजें"
                  : language === "gu"
                  ? "રક્તદાતા શોધો"
                  : "Search Donors"}
              </button>
            </form>

            {/* Search Results */}
            {hasSearched && (
              <div className="pt-4 border-t border-[#D9A52B]/30 space-y-3">
                <p className="text-xs font-bold uppercase tracking-wider text-[#B52A12]">
                  {donors.length} Verified {selectedBg} Donor
                  {donors.length === 1 ? "" : "s"} Found
                </p>
                {donors.length === 0 ? (
                  <p className="rounded-xl bg-[#FAF2E0] border border-[#D9A52B]/40 p-4 text-xs text-[#5C4E46]">
                    No verified {selectedBg} donors matched this filter yet.
                    Please contact our 24/7 Emergency Helpline below or register
                    as a donor.
                  </p>
                ) : (
                  <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
                    {donors.map((d) => (
                      <div
                        key={d.id}
                        className="flex items-center justify-between gap-3 rounded-xl border border-[#D9A52B]/40 bg-[#FFF9EC] p-3.5"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="h-10 w-10 rounded-lg bg-[#B52A12] text-white font-extrabold text-xs flex items-center justify-center shrink-0">
                            <Droplets size={13} className="mr-0.5 text-[#D9A52B]" />
                            {d.bloodGroup}
                          </span>
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-[#29211D] truncate">
                              {d.name}
                            </p>
                            <p className="text-xs text-[#5C4E46] truncate">
                              {[d.village, d.city, d.state]
                                .filter(Boolean)
                                .join(", ")}
                            </p>
                          </div>
                        </div>
                        <a
                          href={`tel:${d.phone}`}
                          className="shrink-0 inline-flex items-center gap-1 rounded-full bg-white border border-[#D9A52B] px-3 py-1.5 text-xs font-bold text-[#B52A12] hover:bg-[#B52A12] hover:text-white transition-colors"
                        >
                          <Phone size={12} />
                          Call
                        </a>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </motion.div>

          {/* Register as Donor */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="rounded-2xl bg-white border border-[#D9A52B]/40 p-6 md:p-8 shadow-xs"
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 rounded-xl bg-[#FAF2E0] border border-[#D9A52B]/40 flex items-center justify-center text-[#B52A12]">
                <UserPlus size={22} />
              </div>
              <div>
                <h3 className="text-lg font-bold text-[#29211D] font-display">
                  {language === "hi"
                    ? "रक्तदाता के रूप में पंजीकरण"
                    : language === "gu"
                    ? "રક્તદાતા તરીકે નોંધણી"
                    : "Register as Donor"}
                </h3>
                <p className="text-xs text-[#5C4E46]">
                  {language === "hi"
                    ? "समाज के आपातकालीन सेवा नेटवर्क से जुड़ें"
                    : language === "gu"
                    ? "સમાજના રક્તદાતા નેટવર્ક સાથે જોડાવો"
                    : "Join our community emergency donor registry"}
                </p>
              </div>
            </div>

            {regSuccess && (
              <div className="mb-4 flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs font-semibold text-emerald-800">
                <CheckCircle2 size={16} className="shrink-0 mt-0.5" />
                <span>{regSuccess}</span>
              </div>
            )}

            {regError && (
              <div className="mb-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs font-semibold text-red-700">
                <AlertCircle size={16} className="shrink-0 mt-0.5" />
                <span>{regError}</span>
              </div>
            )}

            <form onSubmit={handleRegister} className="space-y-3.5">
              <input
                type="text"
                required
                value={regForm.name}
                onChange={(e) =>
                  setRegForm({ ...regForm, name: e.target.value })
                }
                placeholder={
                  language === "hi"
                    ? "पूरा नाम *"
                    : language === "gu"
                    ? "પૂરું નામ *"
                    : "Full Name *"
                }
                className="w-full px-4 py-2.5 rounded-xl bg-[#FAF2E0]/40 border border-[#29211D]/15 text-[#29211D] placeholder:text-[#5C4E46]/60 focus:outline-none focus:border-[#B52A12] text-xs sm:text-sm"
              />
              <input
                type="tel"
                required
                value={regForm.phone}
                onChange={(e) =>
                  setRegForm({ ...regForm, phone: e.target.value })
                }
                placeholder={
                  language === "hi"
                    ? "मोबाइल नंबर *"
                    : language === "gu"
                    ? "મોબાઇલ નંબર *"
                    : "10-Digit Mobile Number *"
                }
                className="w-full px-4 py-2.5 rounded-xl bg-[#FAF2E0]/40 border border-[#29211D]/15 text-[#29211D] placeholder:text-[#5C4E46]/60 focus:outline-none focus:border-[#B52A12] text-xs sm:text-sm"
              />
              <select
                required
                value={regForm.bloodGroup}
                onChange={(e) =>
                  setRegForm({ ...regForm, bloodGroup: e.target.value })
                }
                className="w-full px-4 py-2.5 rounded-xl bg-[#FAF2E0]/40 border border-[#29211D]/15 text-[#29211D] focus:outline-none focus:border-[#B52A12] text-xs sm:text-sm"
              >
                <option value="">
                  {language === "hi"
                    ? "ब्लड ग्रुप चुनें *"
                    : language === "gu"
                    ? "બ્લડ ગ્રુપ પસંદ કરો *"
                    : "Select Blood Group *"}
                </option>
                {bloodGroups.map((bg) => (
                  <option key={bg} value={bg}>
                    {bg}
                  </option>
                ))}
              </select>
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  value={regForm.city}
                  onChange={(e) =>
                    setRegForm({ ...regForm, city: e.target.value })
                  }
                  placeholder={
                    language === "hi"
                      ? "ग्राम / शहर / जिला *"
                      : language === "gu"
                      ? "ગામ / શહેર / જિલ્લો *"
                      : "City / District *"
                  }
                  className="w-full px-4 py-2.5 rounded-xl bg-[#FAF2E0]/40 border border-[#29211D]/15 text-[#29211D] placeholder:text-[#5C4E46]/60 focus:outline-none focus:border-[#B52A12] text-xs sm:text-sm"
                />
                <select
                  value={regForm.state}
                  onChange={(e) =>
                    setRegForm({ ...regForm, state: e.target.value })
                  }
                  className="w-full px-3 py-2.5 rounded-xl bg-[#FAF2E0]/40 border border-[#29211D]/15 text-[#29211D] focus:outline-none focus:border-[#B52A12] text-xs sm:text-sm"
                >
                  <option value="Rajasthan">Rajasthan</option>
                  <option value="Gujarat">Gujarat</option>
                  <option value="Madhya Pradesh">Madhya Pradesh</option>
                  <option value="Maharashtra">Maharashtra</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <input
                type="text"
                value={regForm.gotra}
                onChange={(e) =>
                  setRegForm({ ...regForm, gotra: e.target.value })
                }
                placeholder={
                  language === "hi"
                    ? "गोत्र (वैकल्पिक)"
                    : language === "gu"
                    ? "ગોત્ર (વૈકલ્પિક)"
                    : "Gotra (Optional)"
                }
                className="w-full px-4 py-2.5 rounded-xl bg-[#FAF2E0]/40 border border-[#29211D]/15 text-[#29211D] placeholder:text-[#5C4E46]/60 focus:outline-none focus:border-[#B52A12] text-xs sm:text-sm"
              />
              <button
                type="submit"
                disabled={regLoading}
                className="w-full min-h-[44px] py-3 rounded-full bg-[#B52A12] text-white font-bold text-xs sm:text-sm border border-[#D9A52B] shadow-sm hover:bg-[#8F1F0B] transition-all cursor-pointer inline-flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {regLoading && <Loader2 size={15} className="animate-spin" />}
                {language === "hi"
                  ? "रक्तदाता बनें"
                  : language === "gu"
                  ? "રક્તદાતા બનો"
                  : "Register as Donor"}
              </button>
            </form>
          </motion.div>
        </div>
      </section>

      {/* Emergency Contacts */}
      <section className="py-16 md:py-24 bg-[#FAF2E0]">
        <div className="max-w-4xl mx-auto px-6">
          <SectionHeading
            title={
              language === "hi"
                ? "आपातकालीन संपर्क सूत्र"
                : language === "gu"
                ? "આપાતકાલીન સંપર્ક"
                : "Emergency Helpline"
            }
            titleHi="24x7 सेवा उपलब्ध"
          />
          <div className="grid md:grid-cols-2 gap-4 mt-8">
            {emergencyContacts.map((contact, i) => {
              const name =
                language === "hi"
                  ? contact.nameHi
                  : language === "gu"
                  ? contact.nameGu
                  : contact.nameEn;
              return (
                <motion.a
                  key={i}
                  href={`mailto:${contact.email}`}
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.08 }}
                  className="flex items-center gap-4 p-4 rounded-xl bg-white border border-[#D9A52B]/40 shadow-xs hover:border-[#B52A12] transition-colors"
                >
                  <div className="w-10 h-10 rounded-lg bg-[#FAF2E0] border border-[#D9A52B]/40 flex items-center justify-center text-[#B52A12]">
                    <Mail size={18} />
                  </div>
                  <div>
                    <p className="font-bold text-[#29211D] text-xs sm:text-sm">
                      {name}
                    </p>
                    <p className="text-[#B52A12] font-semibold text-xs">
                      {contact.email}
                    </p>
                    <p className="text-[11px] text-[#5C4E46] mt-0.5">
                      {contact.available}
                    </p>
                  </div>
                </motion.a>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
