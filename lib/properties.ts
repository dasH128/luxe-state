import { createServerSupabaseClient } from "@/lib/supabase/server";
import {
  Property,
  PropertyType,
  PropertyStatus,
} from "@/data/mockProperties";

// ─── Constants ────────────────────────────────────────────────────────────────

export const PAGE_SIZE = 8;

// ─── DB Row Type ──────────────────────────────────────────────────────────────

/**
 * Shape returned directly from the `properties` table in Supabase.
 * Column names use snake_case to match the Postgres schema.
 */
export interface PropertyRow {
  id: number;
  slug: string;
  title: string;
  address: string;
  price: number;
  price_format: "total" | "per_month";
  bedrooms: number;
  bathrooms: number;
  area_sqm: number;
  image_url: string;
  image_alt: string;
  property_type: PropertyType;
  status: PropertyStatus;
  is_featured: boolean;
  featured_badge_text: string | null;
  is_new_arrival: boolean;
  created_at: string;
}

// ─── Pagination Metadata ──────────────────────────────────────────────────────

export interface PaginationMeta {
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
  hasPrevPage: boolean;
  hasNextPage: boolean;
}

export interface PaginatedProperties {
  properties: Property[];
  pagination: PaginationMeta;
}

// ─── Mapper ───────────────────────────────────────────────────────────────────

/**
 * Converts a Supabase DB row into the `Property` UI type used by components.
 * Centralising the mapping here keeps components decoupled from the DB schema.
 */
export function mapPropertyRow(row: PropertyRow): Property {
  return {
    id: row.slug,
    title: row.title,
    address: row.address,
    price: Number(row.price),
    priceFormat: row.price_format,
    bedrooms: row.bedrooms,
    bathrooms: Number(row.bathrooms),
    area: Number(row.area_sqm),
    imageUrl: row.image_url,
    imageAlt: row.image_alt,
    type: row.property_type,
    status: row.status,
    isFeatured: row.is_featured,
    featuredBadgeText: row.featured_badge_text ?? undefined,
    isNewArrival: row.is_new_arrival,
  };
}

// ─── Data Fetchers ────────────────────────────────────────────────────────────

/**
 * Fetches paginated "New in Market" (non-featured) properties.
 *
 * Uses OFFSET pagination. For this dataset (hundreds of listings max),
 * OFFSET performance is excellent. For 10k+ rows, migrate to keyset pagination.
 *
 * Ordered by `id ASC` so that newly inserted properties appear at the end
 * (insertion order = chronological order given identity PK).
 */
export async function fetchNewInMarketProperties(
  page: number = 1
): Promise<PaginatedProperties> {
  const supabase = createServerSupabaseClient();

  const safePage = Math.max(1, page);
  const from = (safePage - 1) * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;

  const { data, count, error } = await supabase
    .from("properties")
    .select("*", { count: "exact" })
    .eq("is_featured", false)
    .order("id", { ascending: true })
    .range(from, to);

  if (error) {
    throw new Error(`Failed to fetch properties: ${error.message}`);
  }

  const totalCount = count ?? 0;
  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

  return {
    properties: (data as PropertyRow[]).map(mapPropertyRow),
    pagination: {
      page: safePage,
      pageSize: PAGE_SIZE,
      totalCount,
      totalPages,
      hasPrevPage: safePage > 1,
      hasNextPage: safePage < totalPages,
    },
  };
}

/**
 * Fetches all featured properties (small, fixed set — no pagination needed).
 */
export async function fetchFeaturedProperties(): Promise<Property[]> {
  const supabase = createServerSupabaseClient();

  const { data, error } = await supabase
    .from("properties")
    .select("*")
    .eq("is_featured", true)
    .order("id", { ascending: true });

  if (error) {
    throw new Error(`Failed to fetch featured properties: ${error.message}`);
  }

  return (data as PropertyRow[]).map(mapPropertyRow);
}
