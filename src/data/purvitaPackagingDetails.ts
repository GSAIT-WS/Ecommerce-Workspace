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
};

export type PackagingDetails = {
  ingredients: string;
  allergen: string;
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
  return {
    ingredients: record.ingredients,
    allergen: record.allergen,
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
  ingredients: "Peanut (47%), Jaggery (35%), Jowar Millet (15%), Liquid glucose, Rice Bran Oil, Rosemary Extract, Salt, and Antioxidant (E300).",
  allergen: "Contains Peanuts.",
  nutrition: {
    servingSize: "100 g",
    energy: "501.00 kcal",
    protein: "16.29 g",
    carbohydrates: "53.60 g",
    totalSugars: "30.25 g",
    addedSugars: "22.19 g",
    totalFat: "24.51 g",
    saturatedFat: "11.32 g",
    unsaturatedFat: "13.19 g",
    mufa: "10.89 g",
    pufa: "5.28 g",
    cholesterol: "0.00 g",
    transFat: "0.00 g",
    sodium: "188.30 mg",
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
  ingredients: "Jaggery (47%), Jowar Kurmura (24%), Peanut (22%), Liquid Glucose, Rice Bran Oil, Rosemary Extract, Salt, Antioxidant (E300).",
  allergen: "Contains Peanuts.",
  nutrition: {
    servingSize: "100 g",
    energy: "468.40 kcal",
    protein: "15.97 g",
    carbohydrates: "65.59 g",
    totalSugars: "41.22 g",
    addedSugars: "31.39 g",
    totalFat: "24.51 g",
    saturatedFat: "11.01 g",
    unsaturatedFat: "12.87 g",
    mufa: "9.59 g",
    pufa: "3.28 g",
    cholesterol: "0.00 g",
    transFat: "0.00 g",
    sodium: "188.00 mg",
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
  ingredients: "Jaggery (35%), Peanuts (22%), Sesame (18%), Jowar Millet (15%), Liquid glucose, Rice Bran Oil, Rosemary Extract, Salt, and Antioxidant (E300).",
  allergen: "Contains Peanuts, Sesame.",
  nutrition: {
    servingSize: "100 g",
    energy: "497.29 kcal",
    protein: "16.53 g",
    carbohydrates: "52.29 g",
    totalSugars: "28.84 g",
    addedSugars: "27.69 g",
    totalFat: "24.49 g",
    saturatedFat: "11.28 g",
    unsaturatedFat: "20.21 g",
    mufa: "11.79 g",
    pufa: "8.42 g",
    cholesterol: "0.00 g",
    transFat: "0.00 g",
    sodium: "190.30 mg",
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
