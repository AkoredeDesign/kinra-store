import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/button";
import { PREFETCH_NAV } from "@/lib/navigation";
import styles from "../page.module.css";

export const metadata: Metadata = { title: "Favourites", alternates: { canonical: "/favourites" } };

export default function FavouritesPage() {
  return (
    <div className={styles.page}>
      <h1 className="display-3">Favourites</h1>
      <div className={styles.empty}>
        <p className="body-lg">Nothing saved yet.</p>
        <ButtonLink href="/collections" prefetch={PREFETCH_NAV}>
          Shop new arrivals
        </ButtonLink>
      </div>
    </div>
  );
}
