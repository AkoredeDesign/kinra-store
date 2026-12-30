import type { Metadata } from "next";
import { BagEmpty } from "@/components/bag/bag-empty";
import { Reveal } from "@/components/motion/reveal";
import { SplitHeading } from "@/components/motion/split-heading";
import { Button } from "@/components/ui/Button";
import { PREFETCH_NAV } from "@/lib/navigation";
import styles from "../page.module.css";

export const metadata: Metadata = { title: "Your bag", alternates: { canonical: "/cart" } };

export default function CartPage() {
  return (
    <div className={styles.page}>
      <SplitHeading as="h1" text="Your bag" className="display-3" />
      <Reveal index={1}>
        <BagEmpty
          action={
            <Button href="/collections" prefetch={PREFETCH_NAV}>
              Continue shopping
            </Button>
          }
        />
      </Reveal>
    </div>
  );
}
