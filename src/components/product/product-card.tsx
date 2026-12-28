import Link from "next/link";
import { productImageKey, viewsOf } from "@/data/products";
import { filterLabels, type Match } from "@/lib/filters";
import { ProductImage } from "./picture";
import styles from "./product-card.module.css";
import { Swatch } from "./swatch";

/** Three columns from 768px, two below (product-grid.module.css). */
const SIZES = "(min-width: 1456px) 440px, (min-width: 768px) 31vw, 46vw";

export function ProductCard({ product, colourway }: Match) {
  const { slug, name, price, colourways } = product;
  const second = viewsOf(product, colourway.colour).includes("side") ? "side" : "back";
  return (
    // The product page arrives in Phase 2b: prefetching it now would log a 404.
    <Link href={`/products/${slug}`} prefetch={false} className={styles.card}>
      <span className={styles.frame}>
        <ProductImage image={productImageKey(slug, colourway.colour, "front")} alt="" sizes={SIZES} />
        <span className={styles.second}>
          <ProductImage image={productImageKey(slug, colourway.colour, second)} alt="" sizes={SIZES} />
        </span>
      </span>
      <span className={styles.name}>{name}</span>
      <span className={styles.details}>
        <span>${price}</span>
        <span className={styles.dots}>
          <span className="visually-hidden">Colours: {colourways.map((c) => filterLabels.colour[c.colour]).join(", ")}</span>
          {colourways.map((c) => (
            <Swatch key={c.colour} colour={c.colour} />
          ))}
        </span>
      </span>
    </Link>
  );
}
