import { createServerSupabaseClient } from "@/lib/supabase/server";
import {
  Property,
  PropertyType,
  PropertyStatus,
} from "@/data/mockProperties";

// ─── Constants ────────────────────────────────────────────────────────────────

export const PAGE_SIZE = 8;

// ─── Filter Types ─────────────────────────────────────────────────────────────

export interface PropertyFilters {
  location?: string;
  minPrice?: number;
  maxPrice?: number;
  propertyType?: string;
  minBedrooms?: number;
  minBathrooms?: number;
}

// ─── DB Row Type ──────────────────────────────────────────────────────────────

/**
 * Shape of each row in the `property_images` table.
 */
export interface PropertyImageRow {
  image_url: string;
  image_alt: string;
  display_order: number;
}

/**
 * Shape returned by Supabase when joining `properties` with `property_images`.
 * Column names use snake_case to match the Postgres schema.
 * `property_images` is ordered by `display_order` ASC; index 0 is the primary/thumbnail.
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
  property_type: PropertyType;
  status: PropertyStatus;
  is_featured: boolean;
  featured_badge_text: string | null;
  is_new_arrival: boolean;
  created_at: string;
  property_images: PropertyImageRow[];

  // Detail fields
  description?: string;
  amenities?: string[];
  latitude?: number;
  longitude?: number;
  garage?: number;
  agent_name?: string;
  agent_avatar?: string;
  agent_rating_stars?: number;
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

// ─── Select string ────────────────────────────────────────────────────────────

/**
 * Reusable Supabase select string that includes the `property_images` relation.
 * The ordering of the nested relation is applied separately via `.order()`.
 */
const PROPERTY_SELECT = "*, property_images(image_url, image_alt, display_order)";

// ─── Mapper ───────────────────────────────────────────────────────────────────

/**
 * Converts a Supabase DB row (with embedded property_images) into the
 * `Property` UI type used by components.
 * `property_images` must already be sorted by `display_order` ASC so that
 * index 0 is the primary/thumbnail image.
 */
export function mapPropertyRow(row: PropertyRow): Property {
  const imgs = row.property_images ?? [];
  const primary = imgs[0];

  return {
    id: row.slug,
    dbId: row.id,
    title: row.title,
    address: row.address,
    price: Number(row.price),
    priceFormat: row.price_format,
    bedrooms: row.bedrooms,
    bathrooms: Number(row.bathrooms),
    area: Number(row.area_sqm),
    imageUrl: primary?.image_url ?? "",
    imageAlt: primary?.image_alt ?? "",
    images: imgs.map((img) => ({ url: img.image_url, alt: img.image_alt })),
    type: row.property_type,
    status: row.status,
    isFeatured: row.is_featured,
    featuredBadgeText: row.featured_badge_text ?? undefined,
    isNewArrival: row.is_new_arrival,
    description: row.description,
    amenities: row.amenities,
    latitude: row.latitude ? Number(row.latitude) : undefined,
    longitude: row.longitude ? Number(row.longitude) : undefined,
    garage: row.garage,
    agentName: row.agent_name,
    agentAvatar: row.agent_avatar,
    agentRatingStars: row.agent_rating_stars
      ? Number(row.agent_rating_stars)
      : undefined,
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
  page: number = 1,
  filters: PropertyFilters = {}
): Promise<PaginatedProperties> {
  const supabase = createServerSupabaseClient();

  const safePage = Math.max(1, page);
  const from = (safePage - 1) * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;

  // Start with the base query and apply filters progressively
  let query = supabase
    .from("properties")
    .select(PROPERTY_SELECT, { count: "exact" })
    .eq("is_featured", false);

  if (filters.location) {
    query = query.ilike("address", `%${filters.location}%`);
  }
  if (filters.minPrice != null) {
    query = query.gte("price", filters.minPrice);
  }
  if (filters.maxPrice != null) {
    query = query.lte("price", filters.maxPrice);
  }
  if (filters.propertyType) {
    query = query.eq("property_type", filters.propertyType);
  }
  if (filters.minBedrooms != null) {
    query = query.gte("bedrooms", filters.minBedrooms);
  }
  if (filters.minBathrooms != null) {
    query = query.gte("bathrooms", filters.minBathrooms);
  }

  const { data, count, error } = await query
    .order("id", { ascending: true })
    .order("display_order", { referencedTable: "property_images", ascending: true })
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
    .select(PROPERTY_SELECT)
    .eq("is_featured", true)
    .order("id", { ascending: true })
    .order("display_order", { referencedTable: "property_images", ascending: true });

  if (error) {
    throw new Error(`Failed to fetch featured properties: ${error.message}`);
  }

  return (data as PropertyRow[]).map(mapPropertyRow);
}

/**
 * Fetches all properties without filters — used by the admin dashboard.
 */
export async function fetchAllProperties(): Promise<PropertyRow[]> {
  const supabase = createServerSupabaseClient();

  const { data, error } = await supabase
    .from("properties")
    .select(PROPERTY_SELECT)
    .order("created_at", { ascending: false })
    .order("display_order", { referencedTable: "property_images", ascending: true });

  if (error) {
    throw new Error(`Failed to fetch all properties: ${error.message}`);
  }

  return (data as PropertyRow[]) ?? [];
}

/**
 * Fetches a single property by its unique slug, including all its images
 * ordered by display_order (index 0 = primary/thumbnail).
 */
export async function fetchPropertyBySlug(
  slug: string
): Promise<Property | null> {
  const supabase = createServerSupabaseClient();

  const { data, error } = await supabase
    .from("properties")
    .select(PROPERTY_SELECT)
    .eq("slug", slug)
    .order("display_order", { referencedTable: "property_images", ascending: true })
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to fetch property by slug: ${error.message}`);
  }

  if (!data) return null;

  return mapPropertyRow(data as PropertyRow);
}
