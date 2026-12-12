/**
 * Product label information per SKU (FSSAI Labelling and Display Regulations,
 * 2020 fields).
 *
 * Currently used on the product page only for `labelImages` (front / back /
 * side views in the gallery). The "Mandatory Product Regulatory Information"
 * section that displayed the other fields has been removed from the product
 * page; the fields are kept so the label data can be shown again later.
 *
 * HOW TO FILL THIS IN
 * -------------------
 * - Copy every value EXACTLY as printed on the approved pack label for that SKU.
 *   Do not paraphrase, round, or "improve" label text.
 * - `null` means "not filled in yet". `getMissingRegulatoryFields()` lists
 *   every unfilled field so nothing is forgotten.
 * - An empty array is a deliberate answer (e.g. `mayContain: []` = the label
 *   declares no "may contain" allergens). Use `null` while unknown.
 * - `skus`: add the product's `product_external_id` (from ecommerce.products)
 *   so the entry is matched exactly. Until then, entries are matched by
 *   product name keywords (see `resolveRegulatoryKey`).
 * - `labelImages`: URLs of the pack photos (front / back / side ...). Put the
 *   files under `public/products/<sku>/` (e.g. `/products/<sku>/back.jpg`) or
 *   use your storage/CDN URLs. These are shown in the product gallery so the
 *   whole label can be read (360° label visibility).
 *
 * Not displayed online (given at delivery instead, per the regulations):
 * batch / lot number, date of manufacture / best before date of the actual unit.
 */

// ── Types ────────────────────────────────────────────────────────────────────

export type FoodType = "veg" | "non-veg";

export type LabelView =
  | "front"
  | "back"
  | "left"
  | "right"
  | "top"
  | "bottom"
  | "nutrition"
  | "ingredients"
  | "other";

export interface LabelImage {
  url: string;
  view: LabelView;
  /** Optional alt text; a sensible default is generated from the view. */
  alt?: string;
}

export interface Ingredient {
  /** As printed, e.g. "Peanuts", "Jaggery", "Jowar (Sorghum)". */
  name: string;
  /** Optional, as printed, e.g. "32%". Required by FSSAI only for emphasised ingredients. */
  percentage?: string | null;
}

export interface NutritionRow {
  /** e.g. "Energy", "Total Sugars". */
  nutrient: string;
  /** e.g. "kcal", "g", "mg". */
  unit: string;
  per100g: string | null;
  perServing: string | null;
  /** % contribution to RDA per serving, as printed (e.g. "9%"). Optional. */
  rdaPerServing?: string | null;
  /** Indent as a sub-row (e.g. "Total Sugars" under "Carbohydrate"). */
  isSubRow?: boolean;
}

export interface NutritionInfo {
  /** e.g. "20 g (1 piece)". */
  servingSize: string | null;
  /** e.g. "1", "12". Optional. */
  servingsPerPack?: string | null;
  rows: NutritionRow[];
  /** Any footnote printed under the table, e.g. RDA basis. */
  footnote?: string | null;
}

export type FboRole =
  | "Manufactured by"
  | "Manufactured for"
  | "Marketed by"
  | "Packed by";

/** Food Business Operator (manufacturer / marketer / packer). */
export interface FoodBusinessOperator {
  role: FboRole;
  name: string | null;
  /** Complete address as printed on the label (including PIN code). */
  address: string | null;
  /** 14-digit FSSAI licence number. */
  fssaiLicenseNumber: string | null;
}

export interface ProductRegulatoryInfo {
  /** Internal key for this entry. */
  key: RegulatoryKey;
  /** Human-readable name, only used in developer warnings. */
  displayName: string;
  /** product_external_id values that use this entry. */
  skus: string[];

  /** e.g. "Sugar Confectionery – Chikki" (as per FSSAI food category / label). */
  foodCategory: string | null;
  /** Veg (green dot) or non-veg (brown triangle) symbol. */
  foodType: FoodType | null;

  /** In DESCENDING order of weight/volume at time of manufacture, as on the label. */
  ingredients: Ingredient[] | null;
  /** Any additional declaration printed with ingredients (additives, flavours ...). */
  ingredientsNote?: string | null;

  nutrition: NutritionInfo;

  /** e.g. "20 g", "6 x 20 g = 120 g". */
  netQuantity: string | null;

  allergens: {
    /** e.g. ["Peanut", "Sesame"]. */
    contains: string[] | null;
    /** e.g. ["Tree nuts"]. Use [] if the label declares none. */
    mayContain: string[] | null;
  };

  shelfLife: {
    /** e.g. "Best before 6 months from the date of manufacture". */
    bestBefore: string | null;
    /** e.g. "Store in a cool, dry and hygienic place, away from direct sunlight". */
    storage: string | null;
    /** e.g. "Once opened, store in an airtight container". Optional. */
    afterOpening?: string | null;
  };

  /** Manufacturer and, if different, marketer / packer. */
  operators: FoodBusinessOperator[];

  /** Pack photos for the gallery (front, back, sides, nutrition panel ...). */
  labelImages: LabelImage[];

  /**
   * For combo / assorted packs: the single products inside. Their ingredients
   * and nutrition tables are shown on the combo's page.
   */
  components?: RegulatoryKey[];
}

export type RegulatoryKey =
  | "jowar-peanut-chikki"
  | "kurmura-peanut-chikki"
  | "sesame-peanut-chikki"
  | "jowar-peanut-jar"
  | "kurmura-peanut-jar"
  | "sesame-peanut-jar"
  | "discovery-pack"
  | "variety-pack"
  | "family-sharing-pack"
  | "unmatched";

// ── Shared building blocks ───────────────────────────────────────────────────

/**
 * Nutrients that must be declared under the FSSAI (Labelling and Display)
 * Regulations, 2020. Fill in per 100 g and per serving exactly as on the label.
 * Add extra rows (e.g. Dietary Fibre, Iron, Calcium) if they are printed.
 */
function mandatoryNutritionRows(): NutritionRow[] {
  return [
    { nutrient: "Energy", unit: "kcal", per100g: null, perServing: null, rdaPerServing: null },
    { nutrient: "Protein", unit: "g", per100g: null, perServing: null },
    { nutrient: "Carbohydrate", unit: "g", per100g: null, perServing: null },
    { nutrient: "Total Sugars", unit: "g", per100g: null, perServing: null, isSubRow: true },
    { nutrient: "Added Sugars", unit: "g", per100g: null, perServing: null, rdaPerServing: null, isSubRow: true },
    { nutrient: "Total Fat", unit: "g", per100g: null, perServing: null, rdaPerServing: null },
    { nutrient: "Saturated Fat", unit: "g", per100g: null, perServing: null, rdaPerServing: null, isSubRow: true },
    { nutrient: "Trans Fat", unit: "g", per100g: null, perServing: null, rdaPerServing: null, isSubRow: true },
    { nutrient: "Cholesterol", unit: "mg", per100g: null, perServing: null },
    { nutrient: "Sodium", unit: "mg", per100g: null, perServing: null, rdaPerServing: null },
  ];
}

function emptyNutrition(): NutritionInfo {
  return { servingSize: null, servingsPerPack: null, rows: mandatoryNutritionRows(), footnote: null };
}

/**
 * Manufacturer details shared by every SKU. Fill once here; if a SKU is made
 * or packed elsewhere, give that SKU its own `operators` array instead.
 */
const PURVITA_MANUFACTURER: FoodBusinessOperator = {
  role: "Manufactured by",
  name: null, // e.g. legal entity name exactly as on label
  address: null, // complete address incl. PIN code
  fssaiLicenseNumber: null, // 14 digits
};

/**
 * Uncomment / fill if the label also lists a separate marketer, and add it to
 * the `operators` arrays below.
 *
 * const PURVITA_MARKETER: FoodBusinessOperator = {
 *   role: "Marketed by",
 *   name: null,
 *   address: null,
 *   fssaiLicenseNumber: null,
 * };
 */

function singleProduct(
  key: RegulatoryKey,
  displayName: string,
): ProductRegulatoryInfo {
  return {
    key,
    displayName,
    skus: [],
    foodCategory: null,
    foodType: null,
    ingredients: null,
    ingredientsNote: null,
    nutrition: emptyNutrition(),
    netQuantity: null,
    allergens: { contains: null, mayContain: null },
    shelfLife: { bestBefore: null, storage: null, afterOpening: null },
    operators: [PURVITA_MANUFACTURER],
    labelImages: [],
  };
}

function comboPack(
  key: RegulatoryKey,
  displayName: string,
  components: RegulatoryKey[],
): ProductRegulatoryInfo {
  return { ...singleProduct(key, displayName), components };
}

// ── Per-SKU data (fill these in from the approved labels) ────────────────────
//
// Example of a filled entry (illustrative format only, NOT real label values):
//
//   foodCategory: "Sugar Confectionery – Chikki",
//   foodType: "veg",
//   ingredients: [
//     { name: "Peanuts", percentage: "xx%" },
//     { name: "Jaggery" },
//     { name: "Jowar (Sorghum)", percentage: "xx%" },
//   ],
//   nutrition: {
//     servingSize: "20 g (1 piece)",
//     servingsPerPack: "1",
//     rows: [{ nutrient: "Energy", unit: "kcal", per100g: "xxx", perServing: "xx", rdaPerServing: "x%" }, ...],
//     footnote: "*%RDA per serve based on 2000 kcal energy requirement of an average adult per day",
//   },
//   netQuantity: "20 g",
//   allergens: { contains: ["Peanut"], mayContain: [] },
//   shelfLife: {
//     bestBefore: "Best before x months from the date of manufacture",
//     storage: "Store in a cool and dry place",
//   },
//   labelImages: [
//     { view: "front", url: "/products/<sku>/front.jpg" },
//     { view: "back", url: "/products/<sku>/back.jpg" },
//     { view: "left", url: "/products/<sku>/left.jpg" },
//     { view: "right", url: "/products/<sku>/right.jpg" },
//   ],

export const PRODUCT_REGULATORY_INFO: Record<RegulatoryKey, ProductRegulatoryInfo> = {
  // Single bars
  "jowar-peanut-chikki": singleProduct("jowar-peanut-chikki", "Jowar Peanut Chikki"),
  "kurmura-peanut-chikki": singleProduct("kurmura-peanut-chikki", "Kurmura Peanut Chikki"),
  "sesame-peanut-chikki": singleProduct("sesame-peanut-chikki", "Sesame Peanut Chikki"),

  // Jars (50 pieces)
  "jowar-peanut-jar": singleProduct("jowar-peanut-jar", "Jowar Peanut Jar"),
  "kurmura-peanut-jar": singleProduct("kurmura-peanut-jar", "Kurmura Peanut Jar"),
  "sesame-peanut-jar": singleProduct("sesame-peanut-jar", "Sesame Peanut Jar"),

  // Assorted packs: fill pack-level fields here (net quantity, allergens for
  // the whole pack, shelf life, images). Ingredients and nutrition are taken
  // from the component products above.
  "discovery-pack": comboPack("discovery-pack", "Discovery Pack (6 pcs)", [
    "jowar-peanut-chikki",
    "kurmura-peanut-chikki",
    "sesame-peanut-chikki",
  ]),
  "variety-pack": comboPack("variety-pack", "Variety Pack (12 pcs)", [
    "jowar-peanut-chikki",
    "kurmura-peanut-chikki",
    "sesame-peanut-chikki",
  ]),
  "family-sharing-pack": comboPack("family-sharing-pack", "Family & Sharing Pack (30 pcs)", [
    "jowar-peanut-chikki",
    "kurmura-peanut-chikki",
    "sesame-peanut-chikki",
  ]),

  // Used when a product cannot be matched to any entry above. Every field
  // stays empty so the page falls back to "Refer to the product label".
  unmatched: singleProduct("unmatched", "Unmatched product"),
};

// ── Lookup helpers ───────────────────────────────────────────────────────────

/** Match a product name to an entry (mirrors resolveProductDescription). */
export function resolveRegulatoryKey(name?: string | null): RegulatoryKey {
  const key = (name ?? "").toLowerCase();

  if (/discovery/.test(key)) return "discovery-pack";
  if (/variety/.test(key)) return "variety-pack";
  if (/family|sharing/.test(key)) return "family-sharing-pack";

  if (/jar/.test(key)) {
    if (/kurmura/.test(key)) return "kurmura-peanut-jar";
    if (/sesame/.test(key)) return "sesame-peanut-jar";
    if (/jowar/.test(key)) return "jowar-peanut-jar";
  }

  if (/kurmura/.test(key)) return "kurmura-peanut-chikki";
  if (/sesame/.test(key)) return "sesame-peanut-chikki";
  if (/jowar/.test(key)) return "jowar-peanut-chikki";

  return "unmatched";
}

/** Find the regulatory entry for a product: exact SKU first, then name. */
export function getProductRegulatoryInfo(product: {
  sku?: string | null;
  name?: string | null;
}): ProductRegulatoryInfo {
  const sku = product.sku?.trim();
  if (sku) {
    const bySku = Object.values(PRODUCT_REGULATORY_INFO).find((entry) =>
      entry.skus.includes(sku),
    );
    if (bySku) return bySku;
  }
  return PRODUCT_REGULATORY_INFO[resolveRegulatoryKey(product.name)];
}

/** Component entries of a combo pack (empty for single products). */
export function getComponentRegulatoryInfo(
  info: ProductRegulatoryInfo,
): ProductRegulatoryInfo[] {
  return (info.components ?? []).map((key) => PRODUCT_REGULATORY_INFO[key]);
}

function isBlank(value: string | null | undefined): boolean {
  return value == null || value.trim() === "";
}

/**
 * Lists the mandatory fields still missing for an entry, as readable paths
 * (e.g. "netQuantity", "operators[0].fssaiLicenseNumber").
 * For combo packs, ingredients and nutrition come from the components.
 */
export function getMissingRegulatoryFields(info: ProductRegulatoryInfo): string[] {
  const missing: string[] = [];
  const isCombo = (info.components?.length ?? 0) > 0;

  if (isBlank(info.foodCategory)) missing.push("foodCategory");
  if (info.foodType == null) missing.push("foodType");
  if (isBlank(info.netQuantity)) missing.push("netQuantity");

  if (!isCombo) {
    if (!info.ingredients || info.ingredients.length === 0) missing.push("ingredients");
    if (isBlank(info.nutrition.servingSize)) missing.push("nutrition.servingSize");
    info.nutrition.rows.forEach((row, i) => {
      if (isBlank(row.per100g)) missing.push(`nutrition.rows[${i}].per100g (${row.nutrient})`);
      if (isBlank(row.perServing)) missing.push(`nutrition.rows[${i}].perServing (${row.nutrient})`);
    });
  }

  if (info.allergens.contains == null) missing.push("allergens.contains");
  if (info.allergens.mayContain == null) missing.push("allergens.mayContain");
  if (isBlank(info.shelfLife.bestBefore)) missing.push("shelfLife.bestBefore");
  if (isBlank(info.shelfLife.storage)) missing.push("shelfLife.storage");

  if (info.operators.length === 0) missing.push("operators");
  info.operators.forEach((op, i) => {
    if (isBlank(op.name)) missing.push(`operators[${i}].name`);
    if (isBlank(op.address)) missing.push(`operators[${i}].address`);
    if (isBlank(op.fssaiLicenseNumber)) missing.push(`operators[${i}].fssaiLicenseNumber`);
    else if (!/^\d{14}$/.test(op.fssaiLicenseNumber!.replace(/\s/g, ""))) {
      missing.push(`operators[${i}].fssaiLicenseNumber (must be 14 digits)`);
    }
  });

  if (!info.labelImages.some((img) => img.view === "front")) missing.push("labelImages (front)");
  if (!info.labelImages.some((img) => img.view === "back")) missing.push("labelImages (back)");

  return missing;
}
