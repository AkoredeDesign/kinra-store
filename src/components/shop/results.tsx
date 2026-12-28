import { Reveal } from "@/components/motion/reveal";
import { ProductCard } from "@/components/product/product-card";
import type { Product } from "@/data/types";
import { filterLabels, findProducts, type Filters } from "@/lib/filters";
import { ClearFilters } from "./clear-filters";
import { FilterBar } from "./filter-bar";
import styles from "./results.module.css";

const COLUMNS = 3;

function offered<T extends string>(labels: Record<T, string>, values: T[]): T[] {
  return (Object.keys(labels) as T[]).filter((value) => values.includes(value));
}

export function Results({ path, products, filters }: { path: string; products: Product[]; filters: Filters }) {
  const matches = findProducts(products, filters);
  // Only what this collection has.
  const options = {
    activity: offered(filterLabels.activity, products.flatMap((p) => p.activities)),
    colour: offered(filterLabels.colour, products.flatMap((p) => p.colourways.map((c) => c.colour))),
  };
  return (
    <div className={styles.results}>
      <FilterBar path={path} filters={filters} options={options} count={matches.length} />
      {matches.length ? (
        <ul className={styles.grid} aria-label="Products">
          {matches.map((match, i) => (
            <li key={`${match.product.slug}-${match.colourway.colour}`}>
              <Reveal index={i % COLUMNS}>
                <ProductCard {...match} />
              </Reveal>
            </li>
          ))}
        </ul>
      ) : (
        <div className={styles.empty}>
          <p className="title-2">No pieces match these filters.</p>
          <ClearFilters path={path} filters={filters} />
        </div>
      )}
    </div>
  );
}

/** Takes the same room as the unfiltered results. */
export function ResultsFallback({ count }: { count: number }) {
  return (
    <div className={styles.results} aria-hidden="true">
      <div className={styles.barRoom} />
      <div className={styles.grid}>
        {Array.from({ length: count }, (_, i) => (
          <div key={i} className={styles.cardRoom} />
        ))}
      </div>
    </div>
  );
}
