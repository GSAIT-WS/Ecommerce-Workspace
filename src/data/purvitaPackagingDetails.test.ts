import { describe, expect, it } from "vitest";
import { resolvePackagingDetails } from "./purvitaPackagingDetails";

describe("PURVITA packaging details", () => {
  it("keeps Jowar packaging values separate", () => {
    const details = resolvePackagingDetails("Jowar peanut chikki", "JPC-909");
    expect(details?.nutrition.energy).toBe("501 kcal");
    expect(details?.nutrition.protein).toBe("16.29 g");
    expect(details?.netWeight).toBe("20 g");
  });

  it("keeps Kurmura packaging values separate", () => {
    const details = resolvePackagingDetails("kurmura peanut chikki", "KPC-456");
    expect(details?.nutrition.energy).toBe("468.4 kcal");
    expect(details?.nutrition.protein).toBe("15.97 g");
    expect(details?.netWeight).toBe("15 g");
  });

  it("keeps Sesame packaging values separate", () => {
    const details = resolvePackagingDetails("Sesame peanut chikki", "SPC-123");
    expect(details?.nutrition.energy).toBe("497.29 kcal");
    expect(details?.nutrition.protein).toBe("16.93 g");
    expect(details?.netWeight).toBe("20 g");
  });

  it("carries the %RDA values and allergens from the labels", () => {
    const sesame = resolvePackagingDetails("Sesame peanut chikki");
    expect(sesame?.allergen).toBe("Contains Peanuts and Sesame.");
    expect(sesame?.nutrition.rda?.energy).toBe("4.9%");
    expect(resolvePackagingDetails("kurmura peanut chikki")?.nutrition.rda?.saturatedFat).toBe("2.05%");
    expect(resolvePackagingDetails("Jowar peanut chikki")?.dietaryType).toBe("Vegetarian");
  });

  it("reads %RDA and dietary type from stored database details", () => {
    const stored = {
      ...resolvePackagingDetails("Jowar peanut chikki"),
      dietaryType: "Vegetarian",
      nutrition: {
        ...resolvePackagingDetails("Jowar peanut chikki")!.nutrition,
        rda: { energy: "5.0%", protein: 5.45 },
      },
    };
    const details = resolvePackagingDetails("anything", null, stored);
    expect(details?.nutrition.rda).toEqual({ energy: "5.0%" });
    expect(details?.dietaryType).toBe("Vegetarian");
  });
});
