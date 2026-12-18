import type { ExtraProductImage } from "@/data/productExtraImages";
import type { LabelImage, LabelView } from "@/data/productRegulatoryInfo";
import { PRODUCT_IMAGE_PLACEHOLDER } from "./productImagePlaceholder";

export type GalleryView = LabelView | "product";

export interface GalleryImage {
  url: string;
  view: GalleryView;
  /** Short caption shown on the thumbnail, e.g. "Back label". */
  label: string;
  alt: string;
  /** True for pack/label photos, which are shown uncropped so text stays legible. */
  isLabel: boolean;
  /** CSS object-position used when the photo is cropped to the square frame. */
  position?: string;
}

export const GALLERY_VIEW_LABELS: Record<GalleryView, string> = {
  product: "Product",
  front: "Front label",
  back: "Back label",
  left: "Left side",
  right: "Right side",
  top: "Top",
  bottom: "Bottom",
  nutrition: "Nutrition panel",
  ingredients: "Ingredients panel",
  other: "Label",
};

/** Order in which label views are shown: front, then around the pack. */
const LABEL_VIEW_ORDER: LabelView[] = [
  "front",
  "back",
  "left",
  "right",
  "top",
  "bottom",
  "nutrition",
  "ingredients",
  "other",
];

/**
 * Builds the product gallery: the front label first (or the main product
 * photo if there is no front label), then the other product photos, then
 * the back / side / panel label views. Duplicates are removed, and there
 * is no padding with placeholder images.
 */
export function buildProductGallery({
  name,
  primaryImage,
  galleryUrls = [],
  labelImages = [],
  extraImages = [],
}: {
  name: string;
  primaryImage?: string | null;
  galleryUrls?: string[];
  labelImages?: LabelImage[];
  /** Extra frontend-bundled product photos, shown after the database ones. */
  extraImages?: ExtraProductImage[];
}): GalleryImage[] {
  const seen = new Set<string>();
  const out: GalleryImage[] = [];

  const push = (
    url: string | null | undefined,
    view: GalleryView,
    alt?: string,
    position?: string,
  ) => {
    if (!url || url === PRODUCT_IMAGE_PLACEHOLDER || seen.has(url)) return;
    seen.add(url);
    const label = GALLERY_VIEW_LABELS[view];
    out.push({
      url,
      view,
      label,
      alt: alt ?? (view === "product" ? name : `${name} – ${label.toLowerCase()}`),
      isLabel: view !== "product",
      ...(position ? { position } : {}),
    });
  };

  const sortedLabels = [...labelImages].sort(
    (a, b) => LABEL_VIEW_ORDER.indexOf(a.view) - LABEL_VIEW_ORDER.indexOf(b.view),
  );
  const front = sortedLabels.find((img) => img.view === "front");

  if (front) push(front.url, "front", front.alt);
  push(primaryImage, "product");
  galleryUrls.forEach((url) => push(url, "product"));
  extraImages.forEach((img) => push(img.url, img.view ?? "product", img.alt, img.position));
  sortedLabels.forEach((img) => push(img.url, img.view, img.alt));

  if (out.length === 0) {
    out.push({
      url: PRODUCT_IMAGE_PLACEHOLDER,
      view: "product",
      label: GALLERY_VIEW_LABELS.product,
      alt: name,
      isLabel: false,
    });
  }

  return out;
}
