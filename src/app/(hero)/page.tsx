import type { Metadata } from "next";
import { CONCEPT_NOTICE, SITE_NAME } from "@/lib/site";
import styles from "./page.module.css";

// Relative URLs resolve against metadataBase (src/lib/site-url.ts).
export const metadata: Metadata = {
  alternates: { canonical: "/" },
  openGraph: { title: SITE_NAME, description: CONCEPT_NOTICE, siteName: SITE_NAME, url: "/", type: "website" },
};

/** Placeholder until Phase 3: tests the display font and the glass header. */
export default function HomePage() {
  return (
    <section className={styles.panel} data-hero-panel data-surface="dark">
      <h1 className="display-1">
        Move <br />
        beautifully.
      </h1>
    </section>
  );
}
