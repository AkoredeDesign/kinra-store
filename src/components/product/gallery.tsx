import { productImageKey, viewsOf } from "@/data/products";
import type { Colourway, Product, View } from "@/data/types";
import { filterLabels } from "@/lib/filters";
import styles from "./gallery.module.css";
import { GalleryTrack } from "./gallery-track";
import { ProductImage } from "./picture";

/** Two columns beside the 400px info column, one beside the 300px one, the whole width on phones. */
const SIZES = "(min-width: 1456px) 448px, (min-width: 1024px) 28vw, (min-width: 768px) 55vw, 92vw";
const viewNames: Record<View, string> = { front: "front view", back: "back view", side: "side view", detail: "close-up" };

/** A two-column grid of whole photos on a desktop; on a phone, a row to swipe through. */
export function Gallery({ product, colourway: { colour } }: { product: Product; colourway: Colourway }) {
  const label = `${product.name} in ${filterLabels.colour[colour]}`;
  const views = viewsOf(product, colour);
  return (
    // A new colourway starts again at its first photo.
    <GalleryTrack key={colour} label={`Photos of ${label}`} count={views.length}>
      {views.map((view, i) => (
        <li key={view} className={styles.slide}>
          <ProductImage
            variant="full"
            image={productImageKey(product.slug, colour, view)}
            alt={`${label}, ${viewNames[view]}`}
            sizes={SIZES}
            priority={i === 0}
          />
        </li>
      ))}
    </GalleryTrack>
  );
}

/** Plain panels: every colourway has at least two photos. */
export function GalleryFallback() {
  return (
    <div className={styles.gallery} aria-hidden="true">
      <div className={styles.track}>
        <div className={`${styles.slide} ${styles.room}`} />
        <div className={`${styles.slide} ${styles.room}`} />
      </div>
    </div>
  );
}
