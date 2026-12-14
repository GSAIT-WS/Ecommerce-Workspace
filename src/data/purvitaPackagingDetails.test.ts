import { describe, expect, it } from "vitest";
import { resolvePackagingDetails } from "./purvitaPackagingDetails";

describe("PURVITA packaging details", () => {
  it("keeps Jowar packaging values separate", () => {
    const details = resolvePackagingDetails("Jowar peanut chikki", "JPC-909");
    expect(details?.nutrition.energy).toBe("501.00 kcal");
    expect(details?.nutrition.protein).toBe("16.29 g");
    expect(details?.netWeight).toBe("20 g");
  });

  it("keeps Kurmura packaging values separate", () => {
    const details = resolvePackagingDetails("kurmura peanut chikki", "KPC-456");
    expect(details?.nutrition.energy).toBe("468.40 kcal");
    expect(details?.nutrition.protein).toBe("15.97 g");
    expect(details?.netWeight).toBe("15 g");
  });

  it("keeps Sesame packaging values separate", () => {
    const details = resolvePackagingDetails("Sesame peanut chikki", "SPC-123");
    expect(details?.nutrition.energy).toBe("497.29 kcal");
    expect(details?.nutrition.protein).toBe("16.53 g");
    expect(details?.netWeight).toBe("20 g");
  });
});
