import { Suspense } from "react";
import NavBar from "@/components/layout/NavBar";
import HeroSection from "@/components/home/HeroSection";
import FeaturedCollections from "@/components/home/FeaturedCollections";
import NewInMarket from "@/components/home/NewInMarket";
import { fetchNewInMarketProperties, PropertyFilters } from "@/lib/properties";

/**
 * Home page — Server Component.
 *
 * Reads search/filter params from the URL via the async `searchParams` prop.
 * All filtering happens on the server (Supabase query).
 *
 * Supported params:
 *   ?page=N          — pagination
 *   &location=...    — address text search
 *   &minPrice=N      — minimum price (integer, no commas)
 *   &maxPrice=N      — maximum price (integer, no commas)
 *   &type=House      — property type (House | Apartment | Condo | Townhouse | Villa | Penthouse)
 *   &beds=N          — minimum bedrooms
 *   &baths=N         — minimum bathrooms
 *
 * FeaturedCollections is hidden whenever any filter is active — showing
 * featured properties mixed with filtered results is confusing for users.
 */
export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{
    page?: string;
    location?: string;
    minPrice?: string;
    maxPrice?: string;
    type?: string;
    beds?: string;
    baths?: string;
  }>;
}) {
  const {
    page: pageParam,
    location,
    minPrice,
    maxPrice,
    type,
    beds,
    baths,
  } = await searchParams;

  // Coerce to a safe integer, defaulting to page 1
  const page = Math.max(1, parseInt(pageParam ?? "1", 10) || 1);

  // Build filters — only include defined, valid values
  const filters: PropertyFilters = {};
  if (location?.trim()) filters.location = location.trim();
  if (minPrice) {
    const n = parseInt(minPrice, 10);
    if (!isNaN(n)) filters.minPrice = n;
  }
  if (maxPrice) {
    const n = parseInt(maxPrice, 10);
    if (!isNaN(n)) filters.maxPrice = n;
  }
  if (type && type !== "Any Type") filters.propertyType = type;
  if (beds) {
    const n = parseInt(beds, 10);
    if (!isNaN(n) && n > 0) filters.minBedrooms = n;
  }
  if (baths) {
    const n = parseInt(baths, 10);
    if (!isNaN(n) && n > 0) filters.minBathrooms = n;
  }

  // Any active filter → hide featured section to keep results unambiguous
  const hasActiveFilters = !!(
    filters.location ||
    filters.minPrice != null ||
    filters.maxPrice != null ||
    filters.propertyType ||
    filters.minBedrooms != null ||
    filters.minBathrooms != null
  );

  const paginatedData = await fetchNewInMarketProperties(page, filters);

  return (
    <>
      <NavBar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        {/*
          HeroSection uses useSearchParams() internally, which requires
          a Suspense boundary to avoid blocking the static shell.
        */}
        <Suspense>
          <HeroSection />
        </Suspense>

        {!hasActiveFilters && <FeaturedCollections />}

        <NewInMarket paginatedData={paginatedData} />
      </main>
    </>
  );
}
