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

  it("adds extra product photos after the database photos, keeping alt text and crop position", () => {
    const gallery = buildProductGallery({
      name: "Jowar Peanut Chikki",
      primaryImage: "/main.jpg",
      galleryUrls: ["/db.jpg"],
      extraImages: [{ url: "/banner.jpg", alt: "Pack with peanuts", position: "80% center" }],
    });

    expect(gallery.map((g) => g.url)).toEqual(["/main.jpg", "/db.jpg", "/banner.jpg"]);
    expect(gallery[2]).toMatchObject({
      view: "product",
      label: "Product",
      alt: "Pack with peanuts",
      position: "80% center",
      isLabel: false,
    });
  });

  it("shows extra pack photos with a view as uncropped label images", () => {
    const gallery = buildProductGallery({
      name: "Sesame Peanut Chikki",
      primaryImage: "/main.jpg",
      extraImages: [{ url: "/rear.jpg", alt: "Back of pack", view: "back" }],
    });

    expect(gallery[1]).toMatchObject({ url: "/rear.jpg", view: "back", label: "Back label", isLabel: true });
  });
});
