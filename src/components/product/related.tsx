import { products } from "@/data/products";
import type { Product } from "@/data/types";
import { ProductRow } from "./product-row";
import styles from "./related.module.css";

const COUNT = 4;

/** The rest of the collection first, then the piece in the same place of each other collection. */
export function relatedTo(product: Product): Product[] {
  const inCollection = (slug: Product["collection"]) => products.filter((p) => p.collection === slug);
  const own = inCollection(product.collection);
  const place = own.indexOf(product);
  const others = [...new Set(products.map((p) => p.collection))]
    .filter((slug) => slug !== product.collection)
    .flatMap((slug) => inCollection(slug)[place] ?? []);
  return [...own.filter((p) => p !== product), ...others].slice(0, COUNT);
}

export function Related({ product }: { product: Product }) {
  return (
    <section className={styles.section} aria-labelledby="related-title">
      <h2 id="related-title" className="title-1">
        You may also like
      </h2>
      <ProductRow label="You may also like" products={relatedTo(product)} />
    </section>
  );
}
