import { describe, expect, it } from "vitest";
import { buildProductGallery } from "./productGallery";
import { PRODUCT_IMAGE_PLACEHOLDER } from "./productImagePlaceholder";

describe("buildProductGallery", () => {
  it("puts the front label first, then product photos, then the remaining label views in pack order", () => {
    const gallery = buildProductGallery({
      name: "Jowar Peanut Chikki",
      primaryImage: "/main.jpg",
      galleryUrls: ["/lifestyle.jpg"],
      labelImages: [
        { view: "right", url: "/right.jpg" },
        { view: "back", url: "/back.jpg" },
        { view: "front", url: "/front.jpg" },
        { view: "left", url: "/left.jpg" },
      ],
    });

    expect(gallery.map((g) => g.url)).toEqual([
      "/front.jpg",
      "/main.jpg",
      "/lifestyle.jpg",
      "/back.jpg",
      "/left.jpg",
      "/right.jpg",
    ]);
    expect(gallery.map((g) => g.label)).toEqual([
      "Front label",
      "Product",
      "Product",
      "Back label",
      "Left side",
      "Right side",
    ]);
    expect(gallery[0].isLabel).toBe(true);
    expect(gallery[1].isLabel).toBe(false);
    expect(gallery[3].alt).toBe("Jowar Peanut Chikki – back label");
  });

  it("removes duplicate URLs and never pads with placeholder images", () => {
    const gallery = buildProductGallery({
      name: "Sesame Peanut Chikki",
      primaryImage: "/front.jpg",
      galleryUrls: ["/front.jpg", "", PRODUCT_IMAGE_PLACEHOLDER],
      labelImages: [{ view: "front", url: "/front.jpg" }],
    });

    expect(gallery).toHaveLength(1);
    expect(gallery[0]).toMatchObject({ url: "/front.jpg", view: "front" });
  });

  it("falls back to a single placeholder when there are no images at all", () => {
    const gallery = buildProductGallery({ name: "X", primaryImage: PRODUCT_IMAGE_PLACEHOLDER });
    expect(gallery).toHaveLength(1);
    expect(gallery[0].url).toBe(PRODUCT_IMAGE_PLACEHOLDER);
  });
});
