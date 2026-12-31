import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CONCEPT_NOTICE } from "@/lib/site";
import styles from "./share-card.module.css";

/* Development only: the default share card, photographed by npm run brand:card. */
export const metadata: Metadata = { title: "Share card" };

export default function ShareCardPage() {
  if (process.env.NODE_ENV === "production") notFound();

  return (
    <main className={styles.card} data-share-card>
      {/* eslint-disable-next-line @next/next/no-img-element -- as it is, never resized */}
      <img className={styles.photo} src="/hero/desktop-1536.webp" alt="" />
      <p className={`wordmark-nav ${styles.wordmark}`}>KINRA</p>
      <h1 className={`display-1 ${styles.headline}`}>Move beautifully.</h1>
      <p className={styles.notice}>{CONCEPT_NOTICE}</p>
    </main>
  );
}
