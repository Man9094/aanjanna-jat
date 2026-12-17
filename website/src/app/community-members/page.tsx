"use client";

import PageHero from "@/components/shared/PageHero";
import StateExecutiveCommitteeSection from "@/components/shared/StateExecutiveCommitteeSection";
import { useLanguage } from "@/context/LanguageContext";

export default function CommunityMembersPage() {
  const { language } = useLanguage();

  return (
    <>
      <PageHero
        title={
          language === "hi"
            ? "प्रदेश कार्यकारिणी समिति"
            : language === "gu"
            ? "પ્રદેશ કારોબારી સમિતિ"
            : "State Executive Committee"
        }
        subtitle={
          language === "hi"
            ? "गुजरात, मध्यप्रदेश एवं राजस्थान में राज्य स्तर पर संगठन की जिम्मेदारी संभालने वाले पदाधिकारी।"
            : language === "gu"
            ? "ગુજરાત, મધ્યપ્રદેશ અને રાજસ્થાનમાં રાજ્ય સ્તરે સંગઠનની જવાબદારી સંભાળતા હોદ્દેદારો."
            : "State-level office bearers guiding Anjana Jat Mahasabha across Gujarat, Madhya Pradesh, and Rajasthan."
        }
        breadcrumbs={[
          {
            label:
              language === "hi"
                ? "समाज प्रतिनिधि"
                : language === "gu"
                ? "કારોબારી સભ્યો"
                : "Community Members",
            href: "/community-members",
          },
        ]}
      />

      <StateExecutiveCommitteeSection
        id="state-executive-committee"
        surface="ivory"
        showFilterTabs
      />
    </>
  );
}
