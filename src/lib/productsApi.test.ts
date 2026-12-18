import { describe, expect, it } from "vitest";
import { mapApiProductToProduct, type ApiProduct } from "./productsApi";

const baseRow: ApiProduct = {
  id: "product-1",
  product_external_id: null,
  name: "Multigrain cookies",
  description: null,
  price: 199,
  compare_at_price: null,
  image_url: null,
  gallery_urls: [],
  category_id: null,
  category_slug: null,
  is_active: true,
  is_in_deletion_period: false,
  weight_grams: null,
  tags: [],
  created_at: "2026-01-01T00:00:00.000Z",
  updated_at: "2026-01-01T00:00:00.000Z",
};

describe("mapApiProductToProduct", () => {
  it("removes vegan and no-added-sugar tags from the displayed product tag", () => {
    expect(mapApiProductToProduct({ ...baseRow, tags: ["Vegan"] }).tag).toBe("Product");
    expect(mapApiProductToProduct({ ...baseRow, tags: ["Vegan Protein"] }).tag).toBe("Product");
    expect(mapApiProductToProduct({ ...baseRow, tags: ["No Added Sugar"] }).tag).toBe("Product");
    expect(mapApiProductToProduct({ ...baseRow, tags: ["No Added Sugars"] }).tag).toBe("Product");
    expect(mapApiProductToProduct({ ...baseRow, tags: ["No Sugar Added"] }).tag).toBe("Product");
  });

  it("uses the first allowed tag", () => {
    expect(
      mapApiProductToProduct({ ...baseRow, tags: ["Vegan", "Multigrain"] }).tag
    ).toBe("Multigrain");
    expect(
      mapApiProductToProduct({ ...baseRow, tags: ["No Added Sugar", "High Protein", "Jowar"] }).tag
    ).toBe("Jowar");
  });

  it("removes unverified nutrition / health claim tags", () => {
    for (const tag of [
      "High Protein",
      "high-protein",
      "Sugar Free",
      "Sugar-Free",
      "Low Sugar",
      "Rich in Fiber",
      "Rich in Fibre",
      "Rich in Iron",
      "Gluten-Free",
      "Gluten Free Formula",
    ]) {
      expect(mapApiProductToProduct({ ...baseRow, tags: [tag] }).tag).toBe("Product");
    }
  });

  it("never derives nutrition values (e.g. protein / calories) from other fields", () => {
    const product = mapApiProductToProduct({ ...baseRow, weight_grams: 120 });
    expect(product).not.toHaveProperty("protein");
    expect(product).not.toHaveProperty("calories");
  });

  it("never sets a hardcoded rating (ratings come only from real reviews)", () => {
    expect(mapApiProductToProduct(baseRow)).not.toHaveProperty("rating");
  });

  it("keeps neutral tags", () => {
    expect(mapApiProductToProduct({ ...baseRow, tags: ["Multigrain"] }).tag).toBe("Multigrain");
    expect(mapApiProductToProduct({ ...baseRow, tags: ["Protein Bars"] }).tag).toBe("Protein Bars");
  });
});
