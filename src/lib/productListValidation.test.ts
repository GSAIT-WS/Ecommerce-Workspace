import { describe, expect, it } from "vitest";
import { validateListProductsParams } from "../../supabase/functions/_shared/services/productService";

describe("validateListProductsParams", () => {
  it("accepts valid filters and pagination", () => {
    const result = validateListProductsParams({
      search: "chikki",
      min_price: 100,
      max_price: 500,
      limit: 20,
      offset: 40,
    });

    expect(result.valid).toBe(true);
  });

  it("rejects a negative minimum price", () => {
    const result = validateListProductsParams({ min_price: -1 });
    expect(result).toEqual({
      valid: false,
      error: "min_price must be a non-negative number",
    });
  });

  it("rejects a negative maximum price", () => {
    const result = validateListProductsParams({ max_price: -1 });
    expect(result).toEqual({
      valid: false,
      error: "max_price must be a non-negative number",
    });
  });

  it("rejects a non-numeric price", () => {
    const result = validateListProductsParams({ max_price: "500" });
    expect(result).toEqual({
      valid: false,
      error: "max_price must be a non-negative number",
    });
  });

  it("rejects minimum price above maximum price", () => {
    const result = validateListProductsParams({
      min_price: 600,
      max_price: 500,
    });
    expect(result).toEqual({
      valid: false,
      error: "min_price must be less than or equal to max_price",
    });
  });

  it("accepts minimum and maximum prices that are equal", () => {
    const result = validateListProductsParams({
      min_price: 500,
      max_price: 500,
    });
    expect(result.valid).toBe(true);
  });

  it("rejects search text longer than 100 characters", () => {
    const result = validateListProductsParams({
      search: "a".repeat(101),
    });
    expect(result).toEqual({
      valid: false,
      error: "search must be 100 characters or fewer",
    });
  });

  it("trims valid search text", () => {
    const result = validateListProductsParams({ search: "  chikki  " });
    expect(result.valid).toBe(true);
    if (result.valid) {
      expect(result.params.search).toBe("chikki");
    }
  });
});
