import NavBar from "@/components/layout/NavBar";
import HeroSection from "@/components/home/HeroSection";
import FeaturedCollections from "@/components/home/FeaturedCollections";
import NewInMarket from "@/components/home/NewInMarket";

export default function Home() {
  return (
    <>
      <NavBar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <HeroSection />
        <FeaturedCollections />
        <NewInMarket />
      </main>
    </>
  );
}
