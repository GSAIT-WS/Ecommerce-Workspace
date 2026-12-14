import { describe, expect, it } from "vitest";
import {
  PRODUCT_REGULATORY_INFO,
  getComponentRegulatoryInfo,
  getMissingRegulatoryFields,
  getProductRegulatoryInfo,
  resolveRegulatoryKey,
  type ProductRegulatoryInfo,
} from "./productRegulatoryInfo";

const MANDATORY_NUTRIENTS = [
  "Energy",
  "Protein",
  "Carbohydrate",
  "Total Sugars",
  "Added Sugars",
  "Total Fat",
  "Saturated Fat",
  "Trans Fat",
  "Cholesterol",
  "Sodium",
];

function filledEntry(): ProductRegulatoryInfo {
  const base = PRODUCT_REGULATORY_INFO["jowar-peanut-chikki"];
  return {
    ...base,
    foodCategory: "Test category",
    foodType: "veg",
    ingredients: [{ name: "A" }, { name: "B" }],
    nutrition: {
      servingSize: "20 g",
      rows: base.nutrition.rows.map((row) => ({ ...row, per100g: "1", perServing: "1" })),
    },
    netQuantity: "20 g",
    allergens: { contains: ["Peanut"], mayContain: [] },
    shelfLife: { bestBefore: "Test", storage: "Test" },
    operators: [
      { role: "Manufactured by", name: "Test Co", address: "Test address", fssaiLicenseNumber: "12345678901234" },
    ],
    labelImages: [
      { view: "front", url: "/f.jpg" },
      { view: "back", url: "/b.jpg" },
    ],
  };
}

describe("resolveRegulatoryKey", () => {
  it.each([
    ["PURVITA Jowar Peanut Chikki", "jowar-peanut-chikki"],
    ["Kurmura Peanut Chikki", "kurmura-peanut-chikki"],
    ["Sesame Peanut Chikki", "sesame-peanut-chikki"],
    ["Sesame Peanut Jar (50 pcs)", "sesame-peanut-jar"],
    ["Kurmura Peanut Jar", "kurmura-peanut-jar"],
    ["Jowar Peanut Jar", "jowar-peanut-jar"],
    ["Discovery Pack", "discovery-pack"],
    ["Variety Pack", "variety-pack"],
    ["Family and Sharing Pack", "family-sharing-pack"],
    ["Something else", "unmatched"],
  ])("maps %s → %s", (name, key) => {
    expect(resolveRegulatoryKey(name)).toBe(key);
  });
});

describe("getProductRegulatoryInfo", () => {
  it("prefers an exact SKU match over the name", () => {
    const entry = PRODUCT_REGULATORY_INFO["sesame-peanut-chikki"];
    entry.skus.push("TEST-SKU-1");
    try {
      expect(getProductRegulatoryInfo({ sku: "TEST-SKU-1", name: "Jowar Peanut Chikki" }).key).toBe(
        "sesame-peanut-chikki",
      );
    } finally {
      entry.skus.pop();
    }
  });

  it("falls back to the product name when the SKU is unknown", () => {
    expect(getProductRegulatoryInfo({ sku: "UNKNOWN", name: "Jowar Peanut Chikki" }).key).toBe(
      "jowar-peanut-chikki",
    );
  });
});

describe("data file structure", () => {
  it("lists every FSSAI-mandated nutrient for every entry", () => {
    for (const entry of Object.values(PRODUCT_REGULATORY_INFO)) {
      expect(entry.nutrition.rows.map((r) => r.nutrient)).toEqual(
        expect.arrayContaining(MANDATORY_NUTRIENTS),
      );
    }
  });

  it("gives every entry at least one manufacturer / marketer", () => {
    for (const entry of Object.values(PRODUCT_REGULATORY_INFO)) {
      expect(entry.operators.length).toBeGreaterThan(0);
    }
  });

  it("points combo packs at existing single-product entries", () => {
    const combo = PRODUCT_REGULATORY_INFO["variety-pack"];
    expect(getComponentRegulatoryInfo(combo).map((c) => c.key)).toEqual([
      "jowar-peanut-chikki",
      "kurmura-peanut-chikki",
      "sesame-peanut-chikki",
    ]);
  });
});

describe("getMissingRegulatoryFields", () => {
  it("returns nothing for a fully filled entry", () => {
    expect(getMissingRegulatoryFields(filledEntry())).toEqual([]);
  });

  it("flags unfilled placeholders", () => {
    const missing = getMissingRegulatoryFields(PRODUCT_REGULATORY_INFO["jowar-peanut-chikki"]);
    expect(missing).toEqual(
      expect.arrayContaining([
        "foodCategory",
        "foodType",
        "ingredients",
        "netQuantity",
        "allergens.contains",
        "shelfLife.bestBefore",
        "operators[0].fssaiLicenseNumber",
        "labelImages (front)",
        "labelImages (back)",
      ]),
    );
  });

  it("rejects an FSSAI licence number that is not 14 digits", () => {
    const entry = filledEntry();
    entry.operators[0].fssaiLicenseNumber = "12345";
    expect(getMissingRegulatoryFields(entry)).toEqual([
      "operators[0].fssaiLicenseNumber (must be 14 digits)",
    ]);
  });

  it("does not require ingredients or nutrition on combo packs", () => {
    const missing = getMissingRegulatoryFields(PRODUCT_REGULATORY_INFO["discovery-pack"]);
    expect(missing).not.toContain("ingredients");
    expect(missing.some((m) => m.startsWith("nutrition"))).toBe(false);
  });
});
