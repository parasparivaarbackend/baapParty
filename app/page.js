import Hero from '@/components/Hero';
import MarqueeTicker from '@/components/MarqueeTicker';
import StatsSection from '@/components/StatsSection';
import PillarsSection from '@/components/PillarsSection';
import EventsSection from '@/components/EventsSection';
import GallerySection from '@/components/GallerySection';
import TestimonialsSection from '@/components/TestimonialsSection';
import BlogSection from '@/components/BlogSection';
import CtaBanner from '@/components/CtaBanner';
import MsgSection from '@/components/MsgSection';

// ✅ होम पेज के अपडेटेड Meta Tags
export const metadata = {
  title: "BAAP Party | Bharatiya Avijit Aawaz Party",
  // title:
  //   "Bharatiya Avijit Aawaz Party | Political Party for Public Welfare in Delhi & Punjab, India",
  description:
    "Bharatiya Avijit Aawaz Party (BAAP Party) promotes education, employment, equality and social justice in Delhi, Punjab and across India.",
  keywords: [
    "Bharatiya Avijit Aawaz Party",
    "BAAP Party",
    "BAAP Party India",
    "Bharatiya Avijit Awaz Party",
    "BAAP Party official website",
    "Avijit Aawaz Party",
    "BAAP Party Delhi",
    "BAAP Party leadership",
    "BAAP Political Party",
    "Join BAAP Party",
    "Political Party in India",
  ],
  icons: {
    icon: "/favicon.ico",
  },
  // ✅ Canonical URL yahan add kiya gaya hai
  alternates: {
    canonical: "https://bharatiyaavijitaawazparty.com/",
  },
};

export default function HomePage() {
  return (
    <>
      <Hero />
      <MarqueeTicker />
      <StatsSection />
      <MsgSection />
      <PillarsSection />
      <EventsSection />
      <GallerySection />
      {/* <TestimonialsSection /> */}
      <BlogSection />
      <CtaBanner />
    </>
  );
}