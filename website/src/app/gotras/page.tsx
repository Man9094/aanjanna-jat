import type { Metadata } from "next";
import GotrasPageClient from "./GotrasPageClient";

export const metadata: Metadata = {
  title: "Gotra Directory | Anjana Jat Mahasabha",
  description:
    "Comprehensive and authentic directory of all 233 traditional Gotras of the Anjana Chaudhari Jat Samaj in Hindi, Gujarati, and English.",
};

export default function GotrasPage() {
  return <GotrasPageClient />;
}
