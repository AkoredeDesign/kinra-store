import type { Metadata } from "next";
import { Reveal } from "@/components/motion/reveal";
import { SplitHeading } from "@/components/motion/split-heading";
import { Button } from "@/components/ui/Button";
import { PREFETCH_NAV } from "@/lib/navigation";
import styles from "../page.module.css";

export const metadata: Metadata = { title: "Favourites", alternates: { canonical: "/favourites" } };

export default function FavouritesPage() {
  return (
    <div className={styles.page}>
      <SplitHeading as="h1" text="Favourites" className="display-3" />
      <Reveal index={1} className={styles.empty}>
        <p className="body-lg">Nothing saved yet.</p>
        <Button href="/collections" prefetch={PREFETCH_NAV}>
          Shop new arrivals
        </Button>
      </Reveal>
    </div>
  );
}
