"use client";

import { useEffect, useRef } from "react";
import type { NamedCard } from "@/components/product/product-cards";
import results from "@/components/shop/results.module.css";
import { Button } from "@/components/ui/Button";
import { pieces } from "@/lib/filters";
import { useFavourites } from "./favourites-provider";
import styles from "./favourites-view.module.css";

/** Empty room until the stored list has been read. */
export function FavouritesView({ cards }: { cards: NamedCard[] }) {
  const { loaded, slugs, clear } = useFavourites();
  const region = useRef<HTMLElement>(null);
  const count = useRef(0);

  // The heart or the "Clear all" that had focus has gone with its card.
  useEffect(() => {
    if (slugs.length < count.current && document.activeElement === document.body) region.current?.focus({ preventScroll: true });
    count.current = slugs.length;
  }, [slugs]);

  const saved = slugs.flatMap((slug) => cards.find((card) => card.slug === slug) ?? []);
  return (
    <section ref={region} tabIndex={-1} aria-label="Saved pieces" className={styles.view} aria-busy={!loaded}>
      {loaded && saved.length === 0 && (
        <div className={styles.empty}>
          <p className="body-lg">No favourites yet.</p>
          <Button href="/collections">Shop collections</Button>
        </div>
      )}
      {saved.length > 0 && (
        <>
          <div className={styles.bar}>
            <p>{pieces(saved.length)}</p>
            <button type="button" className={styles.clear} onClick={clear}>
              Clear all
            </button>
          </div>
          <ul className={results.grid} aria-label="Favourites">
            {saved.map(({ slug, card }) => (
              <li key={slug}>{card}</li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
