import NavBar from "@/components/layout/NavBar";
import HeroSection from "@/components/home/HeroSection";
import FeaturedCollections from "@/components/home/FeaturedCollections";
import NewInMarket from "@/components/home/NewInMarket";
import { fetchNewInMarketProperties } from "@/lib/properties";

/**
 * Home page — Server Component.
 *
 * Reads `?page=N` from the URL via the async `searchParams` prop (Next.js 16+).
 * Fetches paginated properties on the server before rendering, so the page is
 * fully rendered with data on every request — no client-side loading state needed.
 */
export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const { page: pageParam } = await searchParams;

  // Coerce to a safe integer, defaulting to page 1
  const page = Math.max(1, parseInt(pageParam ?? "1", 10) || 1);

  const paginatedData = await fetchNewInMarketProperties(page);

  return (
    <>
      <NavBar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <HeroSection />
        <FeaturedCollections />
        <NewInMarket paginatedData={paginatedData} />
      </main>
    </>
  );
}
