"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  GraduationCap,
  FileText,
  CheckCircle,
  Clock,
  Award,
  BookOpen,
  X,
  Loader2,
  AlertCircle,
} from "lucide-react";
import PageHero from "@/components/shared/PageHero";
import SectionHeading from "@/components/shared/SectionHeading";
import {
  ScholarshipService,
  type ScholarshipProgramItem,
} from "@/services/scholarship.service";
import { useLanguage } from "@/context/LanguageContext";

const defaultScholarships: ScholarshipProgramItem[] = [
  {
    id: "merit-class-10",
    slug: "merit-scholarship-class-10",
    titleHi: "मेधावी छात्रवृत्ति (कक्षा 10)",
    titleGu: "તેજસ્વી વિદ્યાર્થી શિષ્યવૃત્તિ (ધોરણ ૧૦)",
    titleEn: "Merit Scholarship (Class 10)",
    amount: "₹5,000",
    eligibilityHi: "10वीं बोर्ड परीक्षा में 80% या अधिक अंक",
    eligibilityGu: "૧૦મા ધોરણની બોર્ડ પરીક્ષામાં ૮૦%+ ગુણ",
    eligibilityEn: "80%+ marks in Class 10 Board Exam",
    deadline: "Sept 30, 2026",
    academicYear: "2026-27",
    isActive: true,
  },
  {
    id: "merit-class-12",
    slug: "merit-scholarship-class-12",
    titleHi: "मेधावी छात्रवृत्ति (कक्षा 12)",
    titleGu: "તેજસ્વી વિદ્યાર્થી શિષ્યવૃત્તિ (ધોરણ ૧૨)",
    titleEn: "Merit Scholarship (Class 12)",
    amount: "₹10,000",
    eligibilityHi: "12वीं बोर्ड परीक्षा में 75% या अधिक अंक",
    eligibilityGu: "૧૨મા ધોરણની બોર્ડ પરીક્ષામાં ૭૫%+ ગુણ",
    eligibilityEn: "75%+ marks in Class 12 Board Exam",
    deadline: "Sept 30, 2026",
    academicYear: "2026-27",
    isActive: true,
  },
  {
    id: "graduate-degree",
    slug: "graduate-degree-scholarship",
    titleHi: "उच्च शिक्षा स्नातक छात्रवृत्ति",
    titleGu: "ઉચ્ચ શિક્ષણ સ્નાતક શિષ્યવૃત્તિ",
    titleEn: "Graduate Degree Scholarship",
    amount: "₹15,000",
    eligibilityHi:
      "मान्यता प्राप्त विश्वविद्यालय में अध्ययनरत, विगत वर्ष में 70%+",
    eligibilityGu: "માન્ય યુનિવર્સિટીમાં અભ્યાસરત, અગાઉના વર્ષમાં ૭૦%+",
    eligibilityEn:
      "Enrolled in recognized university, 70%+ in previous year",
    deadline: "Oct 15, 2026",
    academicYear: "2026-27",
    isActive: true,
  },
  {
    id: "professional-course",
    slug: "professional-course-scholarship",
    titleHi: "व्यावसायिक एवं तकनीकी पाठ्यक्रम छात्रवृत्ति",
    titleGu: "પ્રોફેશનલ કોર્સ શિષ્યવૃત્તિ",
    titleEn: "Professional Course Scholarship",
    amount: "₹25,000",
    eligibilityHi: "इंजीनियरिंग, मेडिकल, विधि (Law), CA के मेधावी छात्र",
    eligibilityGu: "ઇજનેરી, મેડિકલ, કાયદો (Law), સીએ ના વિદ્યાર્થીઓ",
    eligibilityEn: "Engineering, Medical, Law, CA students with 65%+",
    deadline: "Oct 15, 2026",
    academicYear: "2026-27",
    isActive: true,
  },
  {
    id: "research-phd",
    slug: "research-phd-scholarship",
    titleHi: "शोध एवं पीएचडी छात्रवृत्ति",
    titleGu: "સંશોધન અને પીએચડી શિષ્યવૃત્તિ",
    titleEn: "Research & Ph.D. Scholarship",
    amount: "₹50,000",
    eligibilityHi: "समाज के शोधार्थी एवं डॉक्टोरल स्कॉलर्स",
    eligibilityGu: "સમાજના સંશોધકો અને પીએચડી સ્કોલર્સ",
    eligibilityEn: "Ph.D. scholars from the community",
    deadline: "Nov 1, 2026",
    academicYear: "2026-27",
    isActive: true,
  },
  {
    id: "girls-higher-edu",
    slug: "girls-higher-education-scholarship",
    titleHi: "कन्या शिक्षा प्रोत्साहन छात्रवृत्ति",
    titleGu: "કન્યા કેળવણી પ્રોત્સાહન શિષ્યવૃત્તિ",
    titleEn: "Girls Higher Education Scholarship",
    amount: "₹10,000",
    eligibilityHi:
      "उच्च शिक्षा एवं प्रतियोगी परीक्षा हेतु अध्ययनरत छात्राएं",
    eligibilityGu: "ઉચ્ચ શિક્ષણ મેળવતી સમાજની દીકરીઓ",
    eligibilityEn: "Girl students pursuing higher education",
    deadline: "Oct 31, 2026",
    academicYear: "2026-27",
    isActive: true,
  },
];

const steps = [
  {
    icon: FileText,
    titleHi: "ऑनलाइन आवेदन",
    titleGu: "ઓનલાઇન અરજી",
    titleEn: "Apply Online",
    descHi: "अपना विवरण दर्ज करें और आवेदन प्रपत्र भरें",
    descGu: "વિગતો દાખલ કરો અને અરજી ફોર્મ ભરો",
    descEn: "Fill in the verified application form",
  },
  {
    icon: BookOpen,
    titleHi: "दस्तावेज सत्यापन",
    titleGu: "દસ્તાવેજ ચકાસણી",
    titleEn: "Document Link",
    descHi: "अंकतालिका व प्रमाण पत्र लिंक अथवा विवरण जोड़ें",
    descGu: "માર્કશીટ અને ઓળખપત્રની વિગત જોડો",
    descEn: "Provide marksheet & academic details",
  },
  {
    icon: Clock,
    titleHi: "समिति समीक्षा",
    titleGu: "સમિતિ સમીક્ષા",
    titleEn: "Committee Review",
    descHi: "शिक्षा समिति द्वारा 30 दिनों में पात्रता परीक्षण",
    descGu: "શિક્ષણ સમિતિ દ્વારા ૩૦ દિવસમાં ચકાસણી",
    descEn: "Education committee reviews eligibility",
  },
  {
    icon: Award,
    titleHi: "राशि वितरण",
    titleGu: "રકમ વિતરણ",
    titleEn: "Disbursement",
    descHi: "चयनित विद्यार्थियों के बैंक खाते में सीधी सहायता",
    descGu: "પસંદ થયેલ વિદ્યાર્થીઓના ખાતામાં સીધી સહાય",
    descEn: "Direct bank transfer to selected students",
  },
];

export default function ScholarshipPage() {
  const { language } = useLanguage();
  const [programs, setPrograms] =
    useState<ScholarshipProgramItem[]>(defaultScholarships);
  const [activeProgram, setActiveProgram] =
    useState<ScholarshipProgramItem | null>(null);

  const [appForm, setAppForm] = useState({
    studentName: "",
    fatherOrSpouse: "",
    gotra: "",
    contact: "",
    email: "",
    village: "",
    district: "",
    state: "Rajasthan",
    institution: "",
    courseOrClass: "",
    percentage: "",
    familyIncome: "",
    documentUrl: "",
    statement: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [appError, setAppError] = useState<string | null>(null);
  const [submittedAppNo, setSubmittedAppNo] = useState<string | null>(null);

  useEffect(() => {
    ScholarshipService.getActivePrograms()
      .then((remote) => {
        if (remote && remote.length > 0) {
          setPrograms(remote);
        }
      })
      .catch(() => {
        // Keep static defaults if backend is offline
      });
  }, []);

  const handleApplySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeProgram || submitting) return;

    const pct = Number(appForm.percentage);
    if (isNaN(pct) || pct < 0 || pct > 100) {
      setAppError("Please enter a valid percentage between 0 and 100.");
      return;
    }

    setSubmitting(true);
    setAppError(null);
    try {
      const res = await ScholarshipService.apply({
        programId:
          activeProgram.id.length >= 15 ? activeProgram.id : undefined,
        programTitle: activeProgram.titleEn,
        studentName: appForm.studentName.trim(),
        fatherOrSpouse: appForm.fatherOrSpouse.trim(),
        gotra: appForm.gotra.trim(),
        contact: appForm.contact.trim(),
        email: appForm.email.trim() || undefined,
        village: appForm.village.trim(),
        district: appForm.district.trim(),
        state: appForm.state,
        institution: appForm.institution.trim(),
        courseOrClass: appForm.courseOrClass.trim(),
        percentage: pct,
        familyIncome: appForm.familyIncome.trim() || undefined,
        documentUrl: appForm.documentUrl.trim() || undefined,
        statement: appForm.statement.trim() || undefined,
      });
      setSubmittedAppNo(
        res?.data?.application?.applicationNo || "SCH-2026-SUBMITTED"
      );
    } catch (err: unknown) {
      setAppError(
        err instanceof Error
          ? err.message
          : "Failed to submit scholarship application."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <PageHero
        title={
          language === "hi"
            ? "छात्रवृत्ति एवं शिक्षा प्रोत्साहन"
            : language === "gu"
            ? "શિષ્યવૃત્તિ અને શિક્ષણ પ્રોત્સાહન"
            : "Scholarship Portal"
        }
        titleHi="आँजणा जाट महासभा शिक्षा प्रकोष्ठ"
        subtitle={
          language === "hi"
            ? "शिक्षा में निवेश, समाज के स्वर्णिम भविष्य की नींव। मेधावी एवं जरूरतमंद विद्यार्थियों हेतु छात्रवृत्तियां।"
            : language === "gu"
            ? "શિક્ષણમાં રોકાણ, સમાજના ઉજ્જવળ ભવિષ્યની આધારશિલા. તેજસ્વી વિદ્યાર્થીઓ માટે શિષ્યવૃત્તિ."
            : "Investing in education, investing in the future. Apply for community scholarships."
        }
        breadcrumbs={[
          {
            label:
              language === "hi"
                ? "छात्रवृत्ति"
                : language === "gu"
                ? "શિષ્યવૃત્તિ"
                : "Scholarship",
            href: "/scholarship",
          },
        ]}
      />

      {/* How it works */}
      <section className="py-16 md:py-24 bg-[#FFF9EC]">
        <div className="max-w-5xl mx-auto px-6">
          <SectionHeading
            title={
              language === "hi"
                ? "आवेदन प्रक्रिया के ४ चरण"
                : language === "gu"
                ? "અરજી પ્રક્રિયાના ૪ તબક્કા"
                : "How It Works"
            }
            titleHi="सरल एवं पारदर्शी प्रक्रिया"
          />
          <div className="grid md:grid-cols-4 gap-6 mt-8">
            {steps.map((step, i) => {
              const title =
                language === "hi"
                  ? step.titleHi
                  : language === "gu"
                  ? step.titleGu
                  : step.titleEn;
              const desc =
                language === "hi"
                  ? step.descHi
                  : language === "gu"
                  ? step.descGu
                  : step.descEn;

              return (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.45, delay: i * 0.1 }}
                  className="text-center relative p-5 bg-white rounded-2xl border border-[#D9A52B]/35 shadow-xs"
                >
                  <div className="w-12 h-12 mx-auto mb-3 rounded-xl bg-[#FAF2E0] border border-[#D9A52B]/50 flex items-center justify-center relative text-[#B52A12]">
                    <step.icon size={22} />
                    <span className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-[#B52A12] text-white text-[10px] font-bold flex items-center justify-center">
                      {i + 1}
                    </span>
                  </div>
                  <h3 className="font-bold text-[#29211D] text-xs sm:text-sm mb-1 font-display">
                    {title}
                  </h3>
                  <p className="text-[11px] text-[#5C4E46] leading-relaxed">
                    {desc}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Scholarships List */}
      <section className="py-16 md:py-24 bg-[#FAF2E0]">
        <div className="max-w-7xl mx-auto px-6">
          <SectionHeading
            title={
              language === "hi"
                ? "उपलब्ध छात्रवृत्ति योजनाएं"
                : language === "gu"
                ? "ઉપલબ્ધ શિષ્યવૃત્તિ યોજનાઓ"
                : "Available Scholarships"
            }
            titleHi="शैक्षणिक सत्र 2026-27"
            subtitle={
              language === "hi"
                ? "कक्षा 10, 12, स्नातक, व्यावसायिक एवं शोध छात्रों हेतु महासभा द्वारा संचालित योजनाएं।"
                : language === "gu"
                ? "ધોરણ ૧૦, ૧૨, સ્નાતક અને ઉચ્ચ અભ્યાસ માટે મહાસભા દ્વારા સંચાલિત યોજનાઓ."
                : "Current scholarship programs open for community student applications."
            }
          />

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
            {programs.map((sch, i) => {
              const title =
                language === "hi"
                  ? sch.titleHi
                  : language === "gu"
                  ? sch.titleGu || sch.titleHi
                  : sch.titleEn;
              const eligibility =
                language === "hi"
                  ? sch.eligibilityHi
                  : language === "gu"
                  ? sch.eligibilityGu || sch.eligibilityHi
                  : sch.eligibilityEn;

              return (
                <motion.div
                  key={sch.id || i}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.45, delay: i * 0.08 }}
                  className="rounded-2xl bg-white border border-[#D9A52B]/35 p-6 shadow-xs flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-10 h-10 rounded-lg bg-[#FAF2E0] border border-[#D9A52B]/40 flex items-center justify-center text-[#B52A12]">
                        <GraduationCap size={18} />
                      </div>
                      <div>
                        <h3 className="text-sm sm:text-base font-bold text-[#29211D] leading-snug">
                          {title}
                        </h3>
                        <p className="text-base font-extrabold text-[#B52A12]">
                          {sch.amount}
                        </p>
                      </div>
                    </div>
                    <div className="space-y-2 text-xs">
                      <div className="flex items-start gap-2">
                        <CheckCircle
                          size={14}
                          className="text-[#B52A12] shrink-0 mt-0.5"
                        />
                        <span className="text-[#5C4E46]">{eligibility}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock size={14} className="text-[#D9A52B] shrink-0" />
                        <span className="text-[#5C4E46]">
                          {language === "hi"
                            ? "अंतिम तिथि: "
                            : language === "gu"
                            ? "છેલ્લી તારીખ: "
                            : "Deadline: "}
                          {sch.deadline}
                        </span>
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveProgram(sch);
                      setSubmittedAppNo(null);
                      setAppError(null);
                    }}
                    className="mt-5 w-full min-h-[42px] py-2.5 rounded-full bg-[#B52A12] text-white text-xs font-bold border border-[#D9A52B] shadow-2xs hover:bg-[#8F1F0B] transition-all cursor-pointer"
                  >
                    {language === "hi"
                      ? "आवेदन करें"
                      : language === "gu"
                      ? "અરજી કરો"
                      : "Apply Now"}
                  </button>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Scholarship Application Modal */}
      {activeProgram && (
        <div
          className="fixed inset-0 z-50 bg-[#29211D]/80 flex items-center justify-center p-4"
          onClick={() => setActiveProgram(null)}
        >
          <div
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white border-2 border-[#D9A52B] p-6 sm:p-8 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#29211D]/10 pb-4 mb-5">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#B52A12]">
                  Scholarship Application • {activeProgram.amount}
                </p>
                <h3 className="text-lg sm:text-xl font-bold text-[#29211D]">
                  {language === "hi"
                    ? activeProgram.titleHi
                    : activeProgram.titleEn}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveProgram(null)}
                className="p-1.5 rounded-lg text-[#5C4E46] hover:bg-[#FAF2E0] cursor-pointer"
                aria-label="Close modal"
              >
                <X size={18} />
              </button>
            </div>

            {submittedAppNo ? (
              <div className="py-6 text-center space-y-4">
                <div className="w-14 h-14 mx-auto rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center">
                  <CheckCircle size={30} />
                </div>
                <h4 className="text-xl font-bold text-[#29211D]">
                  Application Submitted Successfully!
                </h4>
                <p className="text-sm text-[#5C4E46]">
                  Official Reference Number:{" "}
                  <strong className="font-mono text-[#B52A12]">
                    {submittedAppNo}
                  </strong>
                </p>
                <p className="text-xs text-[#5C4E46] max-w-md mx-auto">
                  Please save this reference number. The Mahasabha Education
                  Committee will review your academic credentials and contact
                  you on your registered mobile number.
                </p>
                <button
                  type="button"
                  onClick={() => setActiveProgram(null)}
                  className="px-6 py-2.5 rounded-full bg-[#B52A12] text-white text-xs font-bold border border-[#D9A52B] cursor-pointer"
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={handleApplySubmit} className="space-y-4">
                {appError && (
                  <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-700">
                    <AlertCircle size={15} className="shrink-0" />
                    <span>{appError}</span>
                  </div>
                )}

                <div className="grid sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-bold text-[#29211D] mb-1">
                      Student Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={appForm.studentName}
                      onChange={(e) =>
                        setAppForm({ ...appForm, studentName: e.target.value })
                      }
                      className="w-full px-3.5 py-2 rounded-xl border border-[#29211D]/15 bg-[#FFF9EC]/40 text-xs sm:text-sm focus:border-[#B52A12] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#29211D] mb-1">
                      Father / Guardian Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={appForm.fatherOrSpouse}
                      onChange={(e) =>
                        setAppForm({
                          ...appForm,
                          fatherOrSpouse: e.target.value,
                        })
                      }
                      className="w-full px-3.5 py-2 rounded-xl border border-[#29211D]/15 bg-[#FFF9EC]/40 text-xs sm:text-sm focus:border-[#B52A12] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid sm:grid-cols-3 gap-3.5">
                  <div>
                    <label className="block text-xs font-bold text-[#29211D] mb-1">
                      Gotra *
                    </label>
                    <input
                      type="text"
                      required
                      value={appForm.gotra}
                      onChange={(e) =>
                        setAppForm({ ...appForm, gotra: e.target.value })
                      }
                      placeholder="e.g. Solanki"
                      className="w-full px-3.5 py-2 rounded-xl border border-[#29211D]/15 bg-[#FFF9EC]/40 text-xs sm:text-sm focus:border-[#B52A12] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#29211D] mb-1">
                      Mobile Number *
                    </label>
                    <input
                      type="tel"
                      required
                      value={appForm.contact}
                      onChange={(e) =>
                        setAppForm({ ...appForm, contact: e.target.value })
                      }
                      placeholder="10-digit mobile"
                      className="w-full px-3.5 py-2 rounded-xl border border-[#29211D]/15 bg-[#FFF9EC]/40 text-xs sm:text-sm focus:border-[#B52A12] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#29211D] mb-1">
                      Email (Optional)
                    </label>
                    <input
                      type="email"
                      value={appForm.email}
                      onChange={(e) =>
                        setAppForm({ ...appForm, email: e.target.value })
                      }
                      className="w-full px-3.5 py-2 rounded-xl border border-[#29211D]/15 bg-[#FFF9EC]/40 text-xs sm:text-sm focus:border-[#B52A12] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid sm:grid-cols-3 gap-3.5">
                  <div>
                    <label className="block text-xs font-bold text-[#29211D] mb-1">
                      Village / Town *
                    </label>
                    <input
                      type="text"
                      required
                      value={appForm.village}
                      onChange={(e) =>
                        setAppForm({ ...appForm, village: e.target.value })
                      }
                      className="w-full px-3.5 py-2 rounded-xl border border-[#29211D]/15 bg-[#FFF9EC]/40 text-xs sm:text-sm focus:border-[#B52A12] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#29211D] mb-1">
                      District *
                    </label>
                    <input
                      type="text"
                      required
                      value={appForm.district}
                      onChange={(e) =>
                        setAppForm({ ...appForm, district: e.target.value })
                      }
                      className="w-full px-3.5 py-2 rounded-xl border border-[#29211D]/15 bg-[#FFF9EC]/40 text-xs sm:text-sm focus:border-[#B52A12] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#29211D] mb-1">
                      State *
                    </label>
                    <select
                      value={appForm.state}
                      onChange={(e) =>
                        setAppForm({ ...appForm, state: e.target.value })
                      }
                      className="w-full px-3.5 py-2 rounded-xl border border-[#29211D]/15 bg-[#FFF9EC]/40 text-xs sm:text-sm focus:border-[#B52A12] focus:outline-none"
                    >
                      <option value="Rajasthan">Rajasthan</option>
                      <option value="Gujarat">Gujarat</option>
                      <option value="Madhya Pradesh">Madhya Pradesh</option>
                      <option value="Maharashtra">Maharashtra</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                </div>

                <div className="grid sm:grid-cols-3 gap-3.5">
                  <div>
                    <label className="block text-xs font-bold text-[#29211D] mb-1">
                      School / University *
                    </label>
                    <input
                      type="text"
                      required
                      value={appForm.institution}
                      onChange={(e) =>
                        setAppForm({ ...appForm, institution: e.target.value })
                      }
                      className="w-full px-3.5 py-2 rounded-xl border border-[#29211D]/15 bg-[#FFF9EC]/40 text-xs sm:text-sm focus:border-[#B52A12] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#29211D] mb-1">
                      Class / Degree Course *
                    </label>
                    <input
                      type="text"
                      required
                      value={appForm.courseOrClass}
                      onChange={(e) =>
                        setAppForm({
                          ...appForm,
                          courseOrClass: e.target.value,
                        })
                      }
                      placeholder="e.g. Class 12 / B.Tech"
                      className="w-full px-3.5 py-2 rounded-xl border border-[#29211D]/15 bg-[#FFF9EC]/40 text-xs sm:text-sm focus:border-[#B52A12] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#29211D] mb-1">
                      Marks Percentage (%) *
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min={0}
                      max={100}
                      required
                      value={appForm.percentage}
                      onChange={(e) =>
                        setAppForm({ ...appForm, percentage: e.target.value })
                      }
                      placeholder="e.g. 86.5"
                      className="w-full px-3.5 py-2 rounded-xl border border-[#29211D]/15 bg-[#FFF9EC]/40 text-xs sm:text-sm focus:border-[#B52A12] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-bold text-[#29211D] mb-1">
                      Annual Family Income (Optional)
                    </label>
                    <input
                      type="text"
                      value={appForm.familyIncome}
                      onChange={(e) =>
                        setAppForm({ ...appForm, familyIncome: e.target.value })
                      }
                      placeholder="e.g. ₹2,50,000"
                      className="w-full px-3.5 py-2 rounded-xl border border-[#29211D]/15 bg-[#FFF9EC]/40 text-xs sm:text-sm focus:border-[#B52A12] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#29211D] mb-1">
                      Marksheet Google Drive Link (Optional)
                    </label>
                    <input
                      type="url"
                      value={appForm.documentUrl}
                      onChange={(e) =>
                        setAppForm({ ...appForm, documentUrl: e.target.value })
                      }
                      placeholder="https://drive.google.com/..."
                      className="w-full px-3.5 py-2 rounded-xl border border-[#29211D]/15 bg-[#FFF9EC]/40 text-xs sm:text-sm focus:border-[#B52A12] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex-1 min-h-[44px] rounded-full bg-[#B52A12] text-white text-xs sm:text-sm font-bold border border-[#D9A52B] hover:bg-[#8F1F0B] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    {submitting && (
                      <Loader2 size={16} className="animate-spin" />
                    )}
                    <span>Submit Scholarship Application</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveProgram(null)}
                    className="px-5 min-h-[44px] rounded-full border border-[#29211D]/20 text-xs font-bold text-[#5C4E46] hover:bg-[#FAF2E0] cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
