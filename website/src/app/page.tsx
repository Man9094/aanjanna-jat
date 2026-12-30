import dynamic from "next/dynamic";
import HeroSection from "@/components/home/HeroSection";
import BrandIdentitySection from "@/components/home/BrandIdentitySection";

const MissionSection = dynamic(() => import("@/components/home/MissionSection"));
const VillageDirectorySection = dynamic(() => import("@/components/home/VillageDirectorySection"));
const LeaderSpotlight = dynamic(() => import("@/components/home/LeaderSpotlight"));
const TestimonialsCarousel = dynamic(() => import("@/components/home/TestimonialsCarousel"));
const ServicesPreview = dynamic(() => import("@/components/home/ServicesPreview"));
const EventsPreview = dynamic(() => import("@/components/home/EventsPreview"));
const NewsPreview = dynamic(() => import("@/components/home/NewsPreview"));
const GalleryPreview = dynamic(() => import("@/components/home/GalleryPreview"));

export const metadata = {
  title: "Anjana Jat Mahasabha | Official Community Portal",
  description:
    "Official portal of Anjana Jat Mahasabha. Preserving historical heritage, upholding agricultural dignity, and building educational opportunities for youth across Rajasthan, Gujarat, and Madhya Pradesh.",
};

export default function Home() {
  return (
    <>
      <HeroSection />
      <BrandIdentitySection />
      <MissionSection />
      <VillageDirectorySection />
      <LeaderSpotlight />
      <TestimonialsCarousel />
      <ServicesPreview />
      <EventsPreview />
      <NewsPreview />
      <GalleryPreview />
    </>
  );
}
