/**
 * Products API — reads `ecommerce.products` via public PostgREST views when available,
 * otherwise via `list-products` / `get-product-by-id` Edge Functions (direct Postgres).
 */

import { apiCall, hasApiConfig } from "./api";
import { PRODUCT_IMAGE_PLACEHOLDER } from "./productImagePlaceholder";
import { formatProductName } from "./productName";
import { supabase } from "./supabaseClient";

/** Raw product from list-products / get-product-by-id */
export interface ApiProduct {
  id: string;
  product_external_id: string | null;
  name: string;
  description: string | null;
  price: number;
  compare_at_price: number | null;
  image_url: string | null;
  gallery_urls: string[];
  category_id: string | null;
  category_slug?: string | null;
  is_active: boolean;
  is_in_deletion_period: boolean;
  weight_grams: number | null;
  packaging_details?: Record<string, unknown> | null;
  tags: string[];
  created_at: string;
  updated_at: string;
}

/** Frontend Product shape (compatible with ProductCard, etc.) */
export interface Product {
  id: string;
  /** product_external_id: used to match per-SKU label data. */
  sku?: string;
  name: string;
  tag: string;
  price: number;
  originalPrice?: number;
  rating: number;
  image: string;
  galleryImages?: string[];
  category: string;
  isActive: boolean;
  isInDeletionPeriod: boolean;
  weightGrams?: number;
  packagingDetails?: Record<string, unknown>;
}

/**
 * Tags never shown on the storefront (FSSAI Advertising & Claims compliance).
 * The nutrition / health claims below may only be re-enabled once they are
 * backed by lab reports.
 */
const REMOVED_PRODUCT_TAG_PATTERNS = [
  /\bvegan\b/i,
  /\bno added sugars?\b/i,
  /\bno sugar added\b/i,
  /\bsugar[\s-]*free\b/i,
  /\bhigh[\s-]*protein\b/i,
  /\blow[\s-]*sugar\b/i,
  /\brich in (fib(re|er)|iron)\b/i,
  /\bgluten[\s-]*free\b/i,
];

export function mapApiProductToProduct(row: ApiProduct): Product {
  const productTags = (Array.isArray(row.tags) ? row.tags : []).filter(
    (tag): tag is string =>
      typeof tag === "string" &&
      tag.trim().length > 0 &&
      !REMOVED_PRODUCT_TAG_PATTERNS.some((pattern) => pattern.test(tag))
  );
  const tag = productTags.length > 0 ? productTags[0] : "Product";
  const galleryImages = Array.isArray(row.gallery_urls)
    ? row.gallery_urls.filter((u): u is string => typeof u === "string" && u.length > 0)
    : [];
  return {
    id: row.id,
    sku: row.product_external_id ?? undefined,
    name: formatProductName(row.name),
    tag,
    price: row.price,
    originalPrice: row.compare_at_price ?? undefined,
    rating: 4.5,
    image: row.image_url || PRODUCT_IMAGE_PLACEHOLDER,
    galleryImages,
    category: row.category_slug || "",
    isActive: row.is_active,
    isInDeletionPeriod: row.is_in_deletion_period,
    weightGrams: row.weight_grams ?? undefined,
    packagingDetails: row.packaging_details ?? undefined,
  };
}

export interface ListProductsParams {
  category_id?: string;
  category_slug?: string;
  search?: string;
  min_price?: number;
  max_price?: number;
  limit?: number;
  offset?: number;
}

export interface ListProductsResponse {
  success?: boolean;
  data?: {
    items: ApiProduct[];
    total: number;
    limit: number;
    offset: number;
  };
  error?: string;
}

export interface GetProductResponse {
  success?: boolean;
  data?: ApiProduct;
  error?: string;
}

export interface ListCategoriesResponse {
  success?: boolean;
  data?: {
    items: Array<{
      id: string;
      name: string;
      slug: string;
      image_url: string | null;
      is_active: boolean;
      sort_order: number;
    }>;
  };
  error?: string;
}

let hasLoggedProductsConfigError = false;

function isInvalidEcommerceSchemaError(message: string): boolean {
  return message.includes("Invalid schema: ecommerce") || message.includes("PGRST106");
}

function isMissingPublicViewError(message: string): boolean {
  return (
    message.includes("Could not find the table 'public.ecommerce_products'") ||
    message.includes("Could not find the table 'public.ecommerce_categories'") ||
    message.includes("PGRST205")
  );
}

function logProductsConfigErrorOnce(message: string): void {
  if (hasLoggedProductsConfigError) return;
  hasLoggedProductsConfigError = true;
  console.error(message);
}

type DbProductRow = {
  id: string;
  product_external_id: string | null;
  name: string;
  description: string | null;
  price: number;
  compare_at_price: number | null;
  image_url: string | null;
  gallery_urls: string[] | null;
  category_id: string | null;
  is_active: boolean;
  is_in_deletion_period: boolean;
  weight_grams: number | null;
  packaging_details: Record<string, unknown> | null;
  tags: string[] | null;
  created_at: string;
  updated_at: string;
};

function normalizeDbRow(row: DbProductRow, categorySlugById: Map<string, string>): ApiProduct {
  return {
    id: row.id,
    product_external_id: row.product_external_id,
    name: row.name,
    description: row.description,
    price: row.price,
    compare_at_price: row.compare_at_price,
    image_url: row.image_url,
    gallery_urls: row.gallery_urls ?? [],
    category_id: row.category_id,
    category_slug: row.category_id ? (categorySlugById.get(row.category_id) ?? null) : null,
    is_active: row.is_active,
    is_in_deletion_period: row.is_in_deletion_period,
    weight_grams: row.weight_grams,
    packaging_details: row.packaging_details ?? null,
    tags: row.tags ?? [],
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

async function fetchCategorySlugMap(
  categoryIds: Array<string | null | undefined>
): Promise<Map<string, string>> {
  const uniqueIds = Array.from(new Set(categoryIds.filter((id): id is string => Boolean(id))));
  if (uniqueIds.length === 0) return new Map();

  const { data, error } = await supabase
    .schema("ecommerce")
    .from("categories")
    .select("id, slug")
    .in("id", uniqueIds);

  if (error) {
    console.warn("[productsApi] categories lookup failed; continuing without slugs.", error.message);
    return new Map();
  }

  return new Map((data ?? []).map((row) => [row.id as string, (row.slug as string) ?? ""]));
}

async function resolveCategoryIdBySlug(slug: string): Promise<string | null> {
  const { data, error } = await supabase
    .schema("ecommerce")
    .from("categories")
    .select("id")
    .eq("slug", slug)
    .eq("is_active", true)
    .maybeSingle();

  if (error) {
    throw new Error(error.message || "Failed to resolve category");
  }

  return data?.id ?? null;
}

async function fetchProductsFromDatabase(
  params: ListProductsParams = {}
): Promise<{ items: Product[]; total: number }> {
  let resolvedCategoryId: string | undefined = params.category_id;
  if (!resolvedCategoryId && params.category_slug) {
    const fromSlug = await resolveCategoryIdBySlug(params.category_slug);
    if (!fromSlug) {
      return { items: [], total: 0 };
    }
    resolvedCategoryId = fromSlug;
  }

  const limit = params.limit ?? 100;
  const offset = params.offset ?? 0;
  const rangeEnd = offset + Math.max(limit - 1, 0);

  let query = supabase
    .schema("ecommerce")
    .from("products")
    .select(
      "id, product_external_id, name, description, price, compare_at_price, image_url, gallery_urls, category_id, is_active, is_in_deletion_period, weight_grams, packaging_details, tags, created_at, updated_at",
      { count: "exact" }
    )
    .order("updated_at", { ascending: false })
    .range(offset, rangeEnd);

  if (resolvedCategoryId) query = query.eq("category_id", resolvedCategoryId);
  if (params.min_price != null) query = query.gte("price", params.min_price);
  if (params.max_price != null) query = query.lte("price", params.max_price);
  if (params.search) {
    const search = params.search.replace(/[%_]/g, "");
    query = query.or(`name.ilike.%${search}%,description.ilike.%${search}%`);
  }

  const { data, error, count } = await query;
  if (error) {
    throw new Error(error.message || "Failed to fetch products from database");
  }

  const rows = (data ?? []) as DbProductRow[];
  const categorySlugById = await fetchCategorySlugMap(rows.map((row) => row.category_id));
  const items = rows.map((row) => mapApiProductToProduct(normalizeDbRow(row, categorySlugById)));
  return { items, total: count ?? items.length };
}

async function fetchProductsFromPublicView(
  params: ListProductsParams = {}
): Promise<{ items: Product[]; total: number }> {
  const limit = params.limit ?? 100;
  const offset = params.offset ?? 0;
  const rangeEnd = offset + Math.max(limit - 1, 0);

  let query = supabase
    .from("ecommerce_products")
    .select(
      "id, product_external_id, name, description, price, compare_at_price, image_url, gallery_urls, category_id, category_slug, is_active, is_in_deletion_period, weight_grams, packaging_details, tags, created_at, updated_at",
      { count: "exact" }
    )
    .order("updated_at", { ascending: false })
    .range(offset, rangeEnd);

  if (params.category_id) query = query.eq("category_id", params.category_id);
  if (params.category_slug) query = query.eq("category_slug", params.category_slug);
  if (params.min_price != null) query = query.gte("price", params.min_price);
  if (params.max_price != null) query = query.lte("price", params.max_price);
  if (params.search) {
    const search = params.search.replace(/[%_]/g, "");
    query = query.or(`name.ilike.%${search}%,description.ilike.%${search}%`);
  }

  const { data, error, count } = await query;
  if (error) {
    throw new Error(error.message || "Failed to fetch products");
  }

  const items = (data ?? []).map((row) => mapApiProductToProduct(row as ApiProduct));
  return { items, total: count ?? items.length };
}

async function fetchProductByIdFromPublicView(productId: string): Promise<Product | null> {
  const { data, error } = await supabase
    .from("ecommerce_products")
    .select(
      "id, product_external_id, name, description, price, compare_at_price, image_url, gallery_urls, category_id, category_slug, is_active, is_in_deletion_period, weight_grams, packaging_details, tags, created_at, updated_at"
    )
    .eq("id", productId)
    .maybeSingle();

  if (error) throw new Error(error.message || "Failed to fetch product");
  if (!data) return null;
  return mapApiProductToProduct(data as ApiProduct);
}

function buildListProductsQuery(params: ListProductsParams): string {
  const qs = new URLSearchParams();
  if (params.category_id) qs.set("category_id", params.category_id);
  if (params.category_slug) qs.set("category_slug", params.category_slug);
  if (params.search) qs.set("search", params.search);
  if (params.min_price != null) qs.set("min_price", String(params.min_price));
  if (params.max_price != null) qs.set("max_price", String(params.max_price));
  if (params.limit != null) qs.set("limit", String(params.limit));
  if (params.offset != null) qs.set("offset", String(params.offset));
  const query = qs.toString();
  return query ? `?${query}` : "";
}

async function fetchProductsFromEdgeFunction(
  params: ListProductsParams = {}
): Promise<{ items: Product[]; total: number }> {
  if (!hasApiConfig()) {
    throw new Error("Supabase is not configured");
  }

  const { data, error } = await apiCall<ListProductsResponse>(
    `/list-products${buildListProductsQuery(params)}`,
    { method: "GET" }
  );

  if (error) {
    throw new Error(error);
  }
  if (!data?.success || !data.data) {
    throw new Error(data?.error || "Failed to fetch products");
  }

  const items = data.data.items.map((row) => mapApiProductToProduct(row));
  return { items, total: data.data.total };
}

async function fetchProductByIdFromEdgeFunction(productId: string): Promise<Product | null> {
  if (!hasApiConfig()) {
    throw new Error("Supabase is not configured");
  }

  const { data, error } = await apiCall<GetProductResponse>(
    `/get-product-by-id?product_id=${encodeURIComponent(productId)}`,
    { method: "GET" }
  );

  if (error) {
    throw new Error(error);
  }
  if (!data?.success) {
    if (data?.error?.toLowerCase().includes("not found")) return null;
    throw new Error(data?.error || "Failed to fetch product");
  }
  if (!data.data) return null;
  return mapApiProductToProduct(data.data);
}

async function tryFetchProducts(
  fetcher: (params: ListProductsParams) => Promise<{ items: Product[]; total: number }>,
  params: ListProductsParams
): Promise<{ items: Product[]; total: number } | null> {
  try {
    return await fetcher(params);
  } catch (e) {
    const message = e instanceof Error ? e.message : "";
    if (isInvalidEcommerceSchemaError(message) || isMissingPublicViewError(message)) {
      return null;
    }
    throw e;
  }
}

export async function fetchProducts(
  params: ListProductsParams = {}
): Promise<{ items: Product[]; total: number }> {
  const fromView = await tryFetchProducts(fetchProductsFromPublicView, params);
  if (fromView) return fromView;

  const fromDb = await tryFetchProducts(fetchProductsFromDatabase, params);
  if (fromDb) return fromDb;

  try {
    return await fetchProductsFromEdgeFunction(params);
  } catch (edgeErr) {
    const message = edgeErr instanceof Error ? edgeErr.message : "Failed to fetch products";
    logProductsConfigErrorOnce(
      `[productsApi] Could not load products from Supabase: ${message}. Deploy list-products or apply migration 0028_storefront_public_product_api.sql.`
    );
    throw edgeErr;
  }
}

export async function fetchProductById(productId: string): Promise<Product | null> {
  try {
    return await fetchProductByIdFromPublicView(productId);
  } catch (e) {
    const message = e instanceof Error ? e.message : "";
    if (!isInvalidEcommerceSchemaError(message) && !isMissingPublicViewError(message)) {
      throw e;
    }
  }

  try {
    const { data: dbRow, error: dbError } = await supabase
      .schema("ecommerce")
      .from("products")
      .select(
        "id, product_external_id, name, description, price, compare_at_price, image_url, gallery_urls, category_id, is_active, is_in_deletion_period, weight_grams, packaging_details, tags, created_at, updated_at"
      )
      .eq("id", productId)
      .maybeSingle();

    if (dbError) throw new Error(dbError.message || "Failed to fetch product");
    if (!dbRow) return null;
    const categorySlugById = await fetchCategorySlugMap([(dbRow as DbProductRow).category_id]);
    return mapApiProductToProduct(normalizeDbRow(dbRow as DbProductRow, categorySlugById));
  } catch (e) {
    const message = e instanceof Error ? e.message : "";
    if (!isInvalidEcommerceSchemaError(message) && !isMissingPublicViewError(message)) {
      throw e;
    }
  }

  return fetchProductByIdFromEdgeFunction(productId);
}

async function fetchCategoriesFromPublicView(): Promise<
  Array<{ id: string; name: string; slug: string; image_url: string | null }>
> {
  const { data, error } = await supabase
    .from("ecommerce_categories")
    .select("id, name, slug, image_url")
    .order("sort_order", { ascending: true });

  if (error) throw new Error(error.message || "Failed to fetch categories");
  return (data ?? []).map((row) => ({
    id: row.id as string,
    name: row.name as string,
    slug: row.slug as string,
    image_url: (row.image_url as string | null) ?? null,
  }));
}

async function fetchCategoriesFromEdgeFunction(): Promise<
  Array<{ id: string; name: string; slug: string; image_url: string | null }>
> {
  if (!hasApiConfig()) {
    throw new Error("Supabase is not configured");
  }

  const { data, error } = await apiCall<ListCategoriesResponse>("/list-categories", { method: "GET" });
  if (error) throw new Error(error);
  if (!data?.success) {
    throw new Error(data?.error || "Failed to fetch categories");
  }
  return data.data?.items ?? [];
}

export async function fetchCategories(): Promise<
  Array<{ id: string; name: string; slug: string; image_url: string | null }>
> {
  try {
    return await fetchCategoriesFromPublicView();
  } catch (e) {
    const message = e instanceof Error ? e.message : "";
    if (!isMissingPublicViewError(message)) {
      throw e;
    }
  }
  return fetchCategoriesFromEdgeFunction();
}
