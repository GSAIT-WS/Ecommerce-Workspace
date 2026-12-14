export type PackagingNutrition = {
  servingSize: string;
  energy: string;
  protein: string;
  carbohydrates: string;
  totalSugars: string;
  addedSugars: string;
  totalFat: string;
  saturatedFat: string;
  unsaturatedFat: string;
  mufa: string;
  pufa: string;
  cholesterol: string;
  transFat: string;
  sodium: string;
  /** %RDA per 100 g as printed on the label, keyed by nutrient. */
  rda?: Partial<Record<NutrientKey, string>>;
  /** Footnote for the %RDA column, e.g. "% RDA values are based on a 2000-calorie diet." */
  rdaNote?: string;
};

export type NutrientKey = Exclude<keyof PackagingNutrition, "servingSize" | "rda" | "rdaNote">;

export type PackagingDetails = {
  ingredients: string;
  allergen: string;
  /** e.g. "Vegetarian" – shown with the green veg symbol. */
  dietaryType?: string;
  nutrition: PackagingNutrition;
  storage: string;
  netWeight: string;
  mrp: string;
  bestBefore: string;
  manufacturer: string;
  marketer: string;
  fssaiLicences: string[];
  consumerFeedback: string;
};

function parseStringRecord(value: unknown): Partial<Record<NutrientKey, string>> | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const entries = Object.entries(value as Record<string, unknown>).filter(
    (entry): entry is [NutrientKey, string] => typeof entry[1] === "string",
  );
  return entries.length > 0 ? Object.fromEntries(entries) : null;
}

function parseStoredPackagingDetails(value: unknown): PackagingDetails | null {
  if (!value || typeof value !== "object") return null;
  const record = value as Record<string, unknown>;
  const nutrition = record.nutrition;
  if (!nutrition || typeof nutrition !== "object") return null;
  const nutritionRecord = nutrition as Record<string, unknown>;
  const nutritionFields = [
    "servingSize", "energy", "protein", "carbohydrates", "totalSugars", "addedSugars",
    "totalFat", "saturatedFat", "unsaturatedFat", "mufa", "pufa", "cholesterol",
    "transFat", "sodium",
  ] as const;
  if (
    typeof record.ingredients !== "string" ||
    typeof record.allergen !== "string" ||
    typeof record.storage !== "string" ||
    typeof record.netWeight !== "string" ||
    typeof record.mrp !== "string" ||
    typeof record.bestBefore !== "string" ||
    typeof record.manufacturer !== "string" ||
    typeof record.marketer !== "string" ||
    typeof record.consumerFeedback !== "string" ||
    !Array.isArray(record.fssaiLicences) ||
    !record.fssaiLicences.every((licence) => typeof licence === "string") ||
    !nutritionFields.every((field) => typeof nutritionRecord[field] === "string")
  ) {
    return null;
  }
  const rda = parseStringRecord(nutritionRecord.rda);
  return {
    ingredients: record.ingredients,
    allergen: record.allergen,
    ...(typeof record.dietaryType === "string" ? { dietaryType: record.dietaryType } : {}),
    nutrition: {
      servingSize: nutritionRecord.servingSize as string,
      energy: nutritionRecord.energy as string,
      protein: nutritionRecord.protein as string,
      carbohydrates: nutritionRecord.carbohydrates as string,
      totalSugars: nutritionRecord.totalSugars as string,
      addedSugars: nutritionRecord.addedSugars as string,
      totalFat: nutritionRecord.totalFat as string,
      saturatedFat: nutritionRecord.saturatedFat as string,
      unsaturatedFat: nutritionRecord.unsaturatedFat as string,
      mufa: nutritionRecord.mufa as string,
      pufa: nutritionRecord.pufa as string,
      cholesterol: nutritionRecord.cholesterol as string,
      transFat: nutritionRecord.transFat as string,
      sodium: nutritionRecord.sodium as string,
      ...(rda ? { rda } : {}),
      ...(typeof nutritionRecord.rdaNote === "string" ? { rdaNote: nutritionRecord.rdaNote } : {}),
    },
    storage: record.storage,
    netWeight: record.netWeight,
    mrp: record.mrp,
    bestBefore: record.bestBefore,
    manufacturer: record.manufacturer,
    marketer: record.marketer,
    fssaiLicences: record.fssaiLicences as string[],
    consumerFeedback: record.consumerFeedback,
  };
}

export const JOWAR_PACKAGING_DETAILS: PackagingDetails = {
  ingredients: "Peanut (47%), Jaggery (35%), Jowar Millet (13%), Liquid Glucose, Rice Bran Oil, Rosemary Extract, Salt, and Antioxidant (E300).",
  allergen: "Contains Peanuts.",
  dietaryType: "Vegetarian",
  nutrition: {
    servingSize: "100 g",
    energy: "501 kcal",
    protein: "16.29 g",
    carbohydrates: "53.80 g",
    totalSugars: "30.25 g",
    addedSugars: "22.19 g",
    totalFat: "24.51 g",
    saturatedFat: "4.32 g",
    unsaturatedFat: "20.19 g",
    mufa: "14.89 g",
    pufa: "5.29 g",
    cholesterol: "0.00 g",
    transFat: "0.00 mg",
    sodium: "88.30 mg",
    rda: {
      energy: "5.0%",
      protein: "5.45%",
      addedSugars: "8.8%",
      totalFat: "7.3%",
      saturatedFat: "3.9%",
      transFat: "0%",
      sodium: "0.8%",
    },
    rdaNote: "% RDA per serve (20 g), based on a 2000 kcal diet.",
  },
  storage: "Store in a cool and dry place. Keep away from direct sunlight and heat.",
  netWeight: "20 g",
  mrp: "₹10/-",
  bestBefore: "4 months from date of manufacture",
  manufacturer: "Krunashy Foods",
  marketer: "Giri Step Agro Industries Private Limited",
  fssaiLicences: ["13622090000685", "10124999000637"],
  consumerFeedback: "admin@purvita.in",
};

export const KURMURA_PACKAGING_DETAILS: PackagingDetails = {
  ingredients: "Jaggery (47%), Jowar Kurmura (24%), Peanut (22%), Liquid Glucose, Rice Bran Oil, Rosemary Extract, Salt, and Antioxidant (E300).",
  allergen: "Contains Peanuts.",
  dietaryType: "Vegetarian",
  nutrition: {
    servingSize: "100 g",
    energy: "468.4 kcal",
    protein: "15.97 g",
    carbohydrates: "65.39 g",
    totalSugars: "41.22 g",
    addedSugars: "31.49 g",
    totalFat: "24.51 g",
    saturatedFat: "3.01 g",
    unsaturatedFat: "12.87 g",
    mufa: "9.59 g",
    pufa: "3.28 g",
    cholesterol: "0.00 g",
    transFat: "0.00 mg",
    sodium: "188.10 mg",
    rda: {
      energy: "3.51%",
      protein: "3.99%",
      addedSugars: "9.45%",
      totalFat: "5.49%",
      saturatedFat: "2.05%",
      transFat: "0.00%",
      sodium: "1.41%",
    },
    rdaNote: "% RDA per serve (15 g), based on a 2000 kcal diet.",
  },
  storage: "Store in a cool and dry place. Keep away from direct sunlight and heat.",
  netWeight: "15 g",
  mrp: "₹10/-",
  bestBefore: "4 months from date of manufacture",
  manufacturer: "Krunashy Foods",
  marketer: "Giri Step Agro Industries Private Limited",
  fssaiLicences: ["13622090000685", "10124999000637"],
  consumerFeedback: "admin@purvita.in",
};

export const SESAME_PACKAGING_DETAILS: PackagingDetails = {
  ingredients: "Jaggery (35%), Peanuts (22%), Sesame (18%), Jowar Millet (15%), Liquid Glucose, Isomalt (E953), Rice Bran Oil, Rosemary Extract, Salt, and Antioxidant (E300).",
  allergen: "Contains Peanuts and Sesame.",
  dietaryType: "Vegetarian",
  nutrition: {
    servingSize: "100 g",
    energy: "497.29 kcal",
    protein: "16.93 g",
    carbohydrates: "52.29 g",
    totalSugars: "29.84 g",
    addedSugars: "22.69 g",
    totalFat: "24.49 g",
    saturatedFat: "4.28 g",
    unsaturatedFat: "20.21 g",
    mufa: "11.79 g",
    pufa: "8.42 g",
    cholesterol: "0.00 g",
    transFat: "0.00 mg",
    sodium: "190.30 mg",
    rda: {
      energy: "4.9%",
      protein: "5.6%",
      addedSugars: "9.0%",
      totalFat: "7.3%",
      saturatedFat: "3.8%",
      transFat: "0%",
    },
    rdaNote: "% RDA per serve (20 g), based on a 2000 kcal diet.",
  },
  storage: "Store in a cool and dry place. Keep away from direct sunlight and heat.",
  netWeight: "20 g",
  mrp: "₹10/-",
  bestBefore: "4 months from date of manufacture",
  manufacturer: "Krunashy Foods",
  marketer: "Giri Step Agro Industries Private Limited",
  fssaiLicences: ["13622090000685", "10124999000637"],
  consumerFeedback: "admin@purvita.in",
};

export function resolvePackagingDetails(
  name?: string | null,
  sku?: string | null,
  storedDetails?: unknown,
): PackagingDetails | null {
  const stored = parseStoredPackagingDetails(storedDetails);
  if (stored) return stored;

  const key = `${sku ?? ""} ${name ?? ""}`.toLowerCase();
  if (/kurmura|kpc/.test(key)) return KURMURA_PACKAGING_DETAILS;
  if (/sesame|spc/.test(key)) return SESAME_PACKAGING_DETAILS;
  if (/jowar|jpc/.test(key)) return JOWAR_PACKAGING_DETAILS;
  return null;
}
