import { Suspense } from "react";
import type { Product } from "@/data/types";
import { parseFilters, type SearchParams } from "@/lib/filters";
import { CollectionBanner } from "./collection-banner";
import styles from "./collection-page.module.css";
import { Results, ResultsFallback } from "./results";

interface CollectionPageProps {
  name: string;
  line: string;
  /** Key of the cover in src/generated/images.json. */
  cover: string;
  path: string;
  products: Product[];
  searchParams: Promise<SearchParams>;
}

/** Banner, filter bar and grid. Only the part that depends on the address waits for the request. */
export function CollectionPage({ name, line, cover, path, products, searchParams }: CollectionPageProps) {
  return (
    <div className={styles.page}>
      <CollectionBanner name={name} line={line} cover={cover} count={products.length} />
      <div className={styles.results}>
        <Suspense fallback={<ResultsFallback count={products.length} />}>
          {searchParams.then((params) => (
            <Results path={path} products={products} filters={parseFilters(params)} />
          ))}
        </Suspense>
      </div>
    </div>
  );
}
