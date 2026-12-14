import { useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, ZoomIn } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import type { GalleryImage } from "@/lib/productGallery";
import { cn } from "@/lib/utils";

interface ProductGalleryProps {
  images: GalleryImage[];
  productName: string;
  /** Greys out the main image (e.g. product unavailable). */
  dimmed?: boolean;
  /** Badges / banners drawn over the main image. */
  overlay?: ReactNode;
}

/**
 * Product image gallery with front / back / side label views. Label photos
 * are shown uncropped (object-contain) and can be opened full size so that
 * every part of the pack label is readable.
 */
const ProductGallery = ({ images, productName, dimmed = false, overlay }: ProductGalleryProps) => {
  const [selected, setSelected] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);

  const index = Math.min(selected, images.length - 1);
  const current = images[index];
  const hasMany = images.length > 1;
  const labelViewCount = images.filter((img) => img.isLabel).length;

  const go = (delta: number) =>
    setSelected((i) => (i + delta + images.length) % images.length);

  return (
    <div className="space-y-4">
      {/* Main image */}
      <div className="relative aspect-square overflow-hidden rounded-3xl bg-muted">
        <AnimatePresence mode="wait">
          <motion.img
            key={current.url}
            src={current.url}
            alt={current.alt}
            style={current.position ? { objectPosition: current.position } : undefined}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className={cn(
              "h-full w-full",
              current.isLabel ? "object-contain p-2" : "object-cover",
              dimmed && "opacity-40 grayscale",
            )}
          />
        </AnimatePresence>

        {overlay}

        <button
          type="button"
          onClick={() => setZoomOpen(true)}
          className="absolute bottom-3 right-3 flex items-center gap-1.5 rounded-full bg-background/85 px-3 py-1.5 font-body text-xs font-semibold text-foreground shadow-sm backdrop-blur transition-colors hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          aria-label={`View ${current.label.toLowerCase()} full size`}
        >
          <ZoomIn className="h-3.5 w-3.5" aria-hidden />
          {current.label}
        </button>

        {hasMany && (
          <>
            <button
              type="button"
              onClick={() => go(-1)}
              className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-background/85 text-foreground shadow-sm backdrop-blur transition-colors hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              aria-label="Previous image"
            >
              <ChevronLeft className="h-5 w-5" aria-hidden />
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-background/85 text-foreground shadow-sm backdrop-blur transition-colors hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              aria-label="Next image"
            >
              <ChevronRight className="h-5 w-5" aria-hidden />
            </button>
          </>
        )}
      </div>

      {/* Thumbnails */}
      {hasMany && (
        <div
          className="flex gap-3 overflow-x-auto pb-1"
          role="group"
          aria-label={`${productName} images`}
        >
          {images.map((image, i) => (
            <button
              key={image.url}
              type="button"
              onClick={() => setSelected(i)}
              aria-label={`Show ${image.label.toLowerCase()}`}
              aria-current={i === index}
              className="flex shrink-0 flex-col items-center gap-1 focus-visible:outline-none"
            >
              <span
                className={cn(
                  "block h-20 w-20 overflow-hidden rounded-xl border-2 bg-muted transition-all",
                  i === index
                    ? "border-primary ring-2 ring-primary/20"
                    : "border-border hover:border-primary/50",
                )}
              >
                <img
                  src={image.url}
                  alt=""
                  style={image.position ? { objectPosition: image.position } : undefined}
                  className={cn("h-full w-full", image.isLabel ? "object-contain" : "object-cover")}
                />
              </span>
              <span className="max-w-20 truncate font-body text-[11px] text-muted-foreground">
                {image.label}
              </span>
            </button>
          ))}
        </div>
      )}

      {labelViewCount > 0 && (
        <p className="font-body text-xs text-muted-foreground">
          Pack label views available: tap an image to read the full label.
        </p>
      )}

      {/* Full-size viewer */}
      <Dialog open={zoomOpen} onOpenChange={setZoomOpen}>
        <DialogContent className="max-h-[95dvh] max-w-4xl overflow-auto p-3 sm:p-4">
          <DialogTitle className="pr-8 font-display text-base font-semibold">
            {productName}: {current.label}
          </DialogTitle>
          <DialogDescription className="sr-only">
            Full-size image of the {current.label.toLowerCase()}.
          </DialogDescription>
          <img src={current.url} alt={current.alt} className="h-auto w-full rounded-xl object-contain" />
          {hasMany && (
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => go(-1)}
                className="flex items-center gap-1 rounded-full border border-border px-3 py-1.5 font-body text-sm hover:bg-muted"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden /> Previous
              </button>
              <span className="font-body text-xs text-muted-foreground">
                {index + 1} / {images.length}
              </span>
              <button
                type="button"
                onClick={() => go(1)}
                className="flex items-center gap-1 rounded-full border border-border px-3 py-1.5 font-body text-sm hover:bg-muted"
              >
                Next <ChevronRight className="h-4 w-4" aria-hidden />
              </button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ProductGallery;
