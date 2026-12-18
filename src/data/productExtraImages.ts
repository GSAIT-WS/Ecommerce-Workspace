/**
 * Extra product photos bundled with the frontend, shown in the product page
 * gallery after the database images (`image_url` + `gallery_urls`).
 *
 * Temporary: once images are managed in the database (see the
 * `product_images` proposal), move these there and delete this file.
 *
 * To add a photo: put the file in `src/assets/product_images/`, import it
 * below and add it to the product's list. `position` is the CSS
 * object-position used when the square gallery crops a wide photo (e.g.
 * "85% center" keeps a pack that sits on the right of a banner in view).
 * Set `view` for pack/label photos (e.g. "back"): they are captioned
 * "Back label" and shown uncropped so the label text stays readable.
 */
import rearJowar from "@/assets/product_images/jowar_peanut_bar_rear_img.jpeg";
import rearKurmura from "@/assets/product_images/kurmura_bar_rear_img.jpeg";
import rearSesame from "@/assets/product_images/sesame_bar_rear_img.jpeg";
import type { LabelView, RegulatoryKey } from "./productRegulatoryInfo";

export interface ExtraProductImage {
  url: string;
  alt: string;
  /** CSS object-position for the cropped gallery view. */
  position?: string;
  /** Pack/label view; leave out for ordinary product photos. */
  view?: LabelView;
}

export const PRODUCT_EXTRA_IMAGES: Partial<Record<RegulatoryKey, ExtraProductImage[]>> = {
  "jowar-peanut-chikki": [
    { url: rearJowar, alt: "Jowar Peanut Chikki – back of pack with ingredients and nutrition information", view: "back" },
  ],
  "kurmura-peanut-chikki": [
    { url: rearKurmura, alt: "Kurmura Peanut Chikki – back of pack with ingredients and nutrition information", view: "back" },
  ],
  "sesame-peanut-chikki": [
    { url: rearSesame, alt: "Sesame Peanut Chikki – back of pack with ingredients and nutrition information", view: "back" },
  ],
};

export function getExtraProductImages(key: RegulatoryKey): ExtraProductImage[] {
  return PRODUCT_EXTRA_IMAGES[key] ?? [];
}
