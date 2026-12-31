import type { ReactNode } from "react";
import { products } from "@/data/products";
import type { Searchable } from "@/lib/search";
import { Footer } from "./footer";
import { Header, type HeaderTone } from "./header";
import styles from "./site-shell.module.css";

/** Only what search needs: the header is in the browser, and the product copy stays on the server. */
const searchIndex: Searchable[] = products.map(({ slug, name, collection, activities, colourways }) => ({
  slug,
  name,
  collection,
  activities,
  colourways: colourways.map(({ colour }) => ({ colour })),
}));

/**
 * Header, main and footer. "dark" and "glass-light" are for pages that open
 * with a panel marked data-hero-panel, which the header floats over; "light" is
 * for the rest and keeps the content clear of the header.
 */
export function SiteShell({ tone, children }: { tone: HeaderTone; children: ReactNode }) {
  return (
    <>
      <a href="#main" className={styles.skip}>
        Skip to content
      </a>
      <Header tone={tone} searchIndex={searchIndex} />
      <main id="main" tabIndex={-1} className={tone === "light" ? styles.light : styles.dark}>
        {children}
      </main>
      <Footer />
    </>
  );
}
