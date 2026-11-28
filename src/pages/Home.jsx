import { lazy, Suspense } from "react";
import HeroSection from "../components/home/HeroSection";
import SearchCard from "../components/home/SearchCard";

// Lazy load below-the-fold sections for performance

const ExclusiveOffers = lazy(() => import("../components/home/ExclusiveOffers"));
const HowToBook = lazy(() => import("../components/home/HowToBook"));
const WhyGoYatri = lazy(() => import("../components/home/WhyGoYatri"));
const Testimonials = lazy(() => import("../components/home/Testimonials"));
const ReviewsSummary = lazy(() => import("../components/home/ReviewsSummary"));

const SectionSkeleton = () => (
  <div className="py-12 px-6 max-w-7xl mx-auto flex flex-col gap-6 animate-pulse">
    <div className="h-8 bg-gray-200 rounded w-1/4"></div>
    <div className="h-4 bg-gray-200 rounded w-1/3 mb-6"></div>
    <div className="flex gap-4">
      {[1, 2, 3, 4].map(i => <div key={i} className="h-48 bg-gray-200 rounded-xl w-full"></div>)}
    </div>
  </div>
);

export default function Home() {
  return (
    <div className="bg-surface pb-16 md:pb-0">
      <HeroSection />
      
      {/* Search Engine - The primary conversion point */}
      <SearchCard />
      
      <Suspense fallback={<SectionSkeleton />}>
        {/* Trust & Inspiration Layer */}
        <ExclusiveOffers />
        <WhyGoYatri />

        
        {/* Education & Social Proof */}
        <HowToBook />
        <Testimonials />
        <ReviewsSummary />
      </Suspense>
    </div>
  );
}
