import { Suspense } from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import NavBar from "@/components/layout/NavBar";
import HeroSection from "@/components/home/HeroSection";
import FeaturedCollections from "@/components/home/FeaturedCollections";
import NewInMarket from "@/components/home/NewInMarket";
import { fetchNewInMarketProperties, PropertyFilters } from "@/lib/properties";
import { getDictionary, hasLocale } from "@/lib/i18n/dictionaries";
import { createAuthServerClient } from "@/lib/supabase/server-auth";

interface HomePageProps {
  params: Promise<{ lang: string }>;
  searchParams: Promise<{
    page?: string;
    location?: string;
    minPrice?: string;
    maxPrice?: string;
    type?: string;
    beds?: string;
    baths?: string;
  }>;
}

export async function generateMetadata({
  params,
}: HomePageProps): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const dict = await getDictionary(lang);
  return {
    title: dict.metadata.homeTitle,
    description: dict.metadata.homeDescription,
  };
}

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
export default async function HomePage({ params, searchParams }: HomePageProps) {
  const { lang } = await params;

  if (!hasLocale(lang)) notFound();

  const dict = await getDictionary(lang);

  const {
    page: pageParam,
    location,
    minPrice,
    maxPrice,
    type,
    beds,
    baths,
  } = await searchParams;

  const page = Math.max(1, parseInt(pageParam ?? "1", 10) || 1);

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

  const hasActiveFilters = !!(
    filters.location ||
    filters.minPrice != null ||
    filters.maxPrice != null ||
    filters.propertyType ||
    filters.minBedrooms != null ||
    filters.minBathrooms != null
  );

  const paginatedData = await fetchNewInMarketProperties(page, filters);

  const supabase = await createAuthServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  const navUser = user
    ? {
        avatar_url: user.user_metadata?.avatar_url ?? null,
        full_name: user.user_metadata?.full_name ?? null,
        email: user.email ?? null,
      }
    : null;

  return (
    <>
      <NavBar lang={lang} tNav={dict.nav} tLang={dict.languageSelector} user={navUser} />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        {/*
          HeroSection uses useSearchParams() internally, which requires
          a Suspense boundary to avoid blocking the static shell.
        */}
        <Suspense>
          <HeroSection
            tHero={dict.hero}
            tTypes={dict.propertyTypes}
            tModal={dict.filtersModal}
          />
        </Suspense>

        {!hasActiveFilters && (
          <FeaturedCollections tFeatured={dict.featured} tCard={dict.propertyCard} />
        )}

        <NewInMarket
          paginatedData={paginatedData}
          tMarket={dict.newInMarket}
          tCard={dict.propertyCard}
          tPagination={dict.pagination}
        />
      </main>
    </>
  );
}
