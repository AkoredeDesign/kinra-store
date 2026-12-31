import { Suspense } from "react";
import { Reveal } from "@/components/motion/reveal";
import { ProductCard } from "@/components/product/product-card";
import grid from "@/components/shop/results.module.css";
import { products } from "@/data/products";
import type { SearchParams } from "@/lib/filters";
import { cleanQuery, results, searchProducts } from "@/lib/search";
import styles from "./search-page.module.css";
import { SearchSuggestions } from "./search-suggestions";

const COLUMNS = 3;

function Results({ query }: { query: string }) {
  if (!query) {
    return (
      <>
        <h1 className={`display-3 ${styles.heading}`}>Search</h1>
        <SearchSuggestions />
      </>
    );
  }
  const found = searchProducts(products, query);
  return (
    <>
      {/* Always two lines, the second cut when it is too long, so it takes the room of the fallback. */}
      <h1 className={`display-3 ${styles.heading}`}>
        Results for <span className={styles.query}>“{query}”</span>
      </h1>
      <p className={styles.count}>{results(found.length)}</p>
      {found.length ? (
        <ul className={grid.grid} aria-label="Products">
          {found.map((match, i) => (
            <li key={match.product.slug}>
              <Reveal index={i % COLUMNS}>
                <ProductCard {...match} />
              </Reveal>
            </li>
          ))}
        </ul>
      ) : (
        <div className={styles.none}>
          <p className={`title-2 ${styles.message}`}>No pieces match “{query}”.</p>
          <SearchSuggestions />
        </div>
      )}
    </>
  );
}

/** Takes the same room as one row of results. */
function Fallback() {
  return (
    <div className={styles.results} aria-hidden="true">
      <div className={`display-3 ${styles.heading}`} />
      <p className={styles.count}>&nbsp;</p>
      <div className={grid.grid}>
        {Array.from({ length: COLUMNS }, (_, i) => (
          <div key={i} className={grid.cardRoom} />
        ))}
      </div>
    </div>
  );
}

/** All of the page depends on the address, so all of it waits for the request. */
export function SearchPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  return (
    <div className={styles.page}>
      <Suspense fallback={<Fallback />}>
        {searchParams.then(({ q }) => {
          const query = cleanQuery([q].flat()[0] ?? "");
          return (
            <div key={query} className={styles.results}>
              <Results query={query} />
            </div>
          );
        })}
      </Suspense>
    </div>
  );
}
