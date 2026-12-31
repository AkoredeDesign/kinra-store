import type { Metadata } from "next";
import { FavouritesView } from "@/components/favourites/favourites-view";
import { SplitHeading } from "@/components/motion/split-heading";
import { productCards } from "@/components/product/product-cards";
import styles from "../page.module.css";

export const metadata: Metadata = { title: "Favourites", alternates: { canonical: "/favourites" } };

export default function FavouritesPage() {
  return (
    <div className={styles.page}>
      <SplitHeading as="h1" text="Favourites" className="display-3" />
      <FavouritesView cards={productCards()} />
    </div>
  );
}
