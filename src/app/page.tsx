import type { Metadata } from "next";
import { CONCEPT_NOTICE, SITE_NAME } from "@/lib/site";
import styles from "./page.module.css";

// Relative URLs resolve against metadataBase (src/lib/site-url.ts).
export const metadata: Metadata = {
  alternates: { canonical: "/" },
  openGraph: { title: SITE_NAME, description: CONCEPT_NOTICE, siteName: SITE_NAME, url: "/", type: "website" },
};

export default function HomePage() {
  return (
    <main className={styles.page}>
      <h1 className={styles.wordmark}>KINRA</h1>
      <p className={styles.notice}>{CONCEPT_NOTICE}</p>
    </main>
  );
}
