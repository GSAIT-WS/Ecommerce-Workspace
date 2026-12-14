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

export function resolvePackagingDetails(name?: string | null, externalId?: string | null): PackagingDetails | null {
  const key = `${externalId ?? ""} ${name ?? ""}`.toLowerCase();
  if (/kurmura|kpc/.test(key)) return KURMURA_PACKAGING_DETAILS;
  if (/sesame|spc/.test(key)) return SESAME_PACKAGING_DETAILS;
  if (/jowar|jpc/.test(key)) return JOWAR_PACKAGING_DETAILS;
  return null;
}
