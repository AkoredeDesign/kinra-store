import type { Metadata } from "next";
import { FavouritesView } from "@/components/favourites/favourites-view";
import { SplitHeading } from "@/components/motion/split-heading";
import { productCards } from "@/components/product/product-cards";
import { pageMetadata } from "@/lib/metadata";
import { CONCEPT_NOTICE } from "@/lib/site";
import styles from "../page.module.css";

export const metadata: Metadata = pageMetadata({
  title: "Favourites",
  description: `The pieces you saved, kept in this browser only. ${CONCEPT_NOTICE}`,
  path: "/favourites",
});

export default function FavouritesPage() {
  return (
    <div className={styles.page}>
      <SplitHeading as="h1" text="Favourites" className="display-3" />
      <FavouritesView cards={productCards()} />
    </div>
  );
}
