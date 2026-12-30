import { productImageKey, viewsOf } from "@/data/products";
import type { Colourway, Product, View } from "@/data/types";
import { filterLabels } from "@/lib/filters";
import styles from "./gallery.module.css";
import { GalleryStage } from "./gallery-stage";
import { ProductImage } from "./picture";

/** As wide as .gallery in product-page.module.css. */
const SIZES = "(min-width: 1024px) calc(66.7vh - 80px), (min-width: 768px) 55vw, 92vw";
const viewNames: Record<View, string> = { front: "front view", back: "back view", side: "side view", detail: "close-up" };

/** One large photo of the chosen colourway, with its other views as thumbnails on it. */
export function Gallery({ product, colourway: { colour } }: { product: Product; colourway: Colourway }) {
  const label = `${product.name} in ${filterLabels.colour[colour]}`;
  const views = viewsOf(product, colour).map((view, i) => {
    const image = productImageKey(product.slug, colour, view);
    return {
      name: viewNames[view],
      photo: <ProductImage variant="full" image={image} alt={`${label}, ${viewNames[view]}`} sizes={SIZES} priority={i === 0} />,
      thumb: <ProductImage variant="full" image={image} alt="" sizes="64px" />,
    };
  });
  // A new colourway starts again at its first photo.
  return <GalleryStage key={colour} label={`Photos of ${label}`} views={views} />;
}

/** A plain panel of the same size. */
export function GalleryFallback() {
  return <div className={styles.stage} aria-hidden="true" />;
}
