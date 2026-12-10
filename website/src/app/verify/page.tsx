import { Suspense } from "react";
import type { Metadata } from "next";
import VerifyPageClient from "./VerifyPageClient";

export const metadata: Metadata = {
  title: "Verify Official Membership Card | Anjana Jat Mahasabha",
  description:
    "Verify the authenticity and approval status of an official Anjana Jat Mahasabha digital membership identity card.",
};

export default function VerifyPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[60vh] bg-[#FFF9EC] flex items-center justify-center text-sm font-semibold text-[#B52A12]">
          Verifying membership credentials...
        </div>
      }
    >
      <VerifyPageClient />
    </Suspense>
  );
}
