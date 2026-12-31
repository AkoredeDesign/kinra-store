import { Reveal } from "@/components/motion/reveal";
import type { Product } from "@/data/types";
import { ProductCard } from "./product-card";
import styles from "./product-row.module.css";

/** Four columns from 1024px, two below. */
export const ROW_SIZES = "(min-width: 1456px) 322px, (min-width: 1024px) 22vw, 46vw";

/** Four pieces, each in its primary colourway. */
export function ProductRow({ label, products }: { label: string; products: Product[] }) {
  return (
    <ul className={styles.grid} aria-label={label}>
      {products.map((product, i) => (
        <li key={product.slug}>
          <Reveal index={i}>
            <ProductCard product={product} colourway={product.colourways[0]} sizes={ROW_SIZES} />
          </Reveal>
        </li>
      ))}
    </ul>
  );
}
