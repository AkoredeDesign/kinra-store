import type { Metadata } from "next";
import { BagEmpty } from "@/components/bag/bag-empty";
import { ButtonLink } from "@/components/ui/button";
import { PREFETCH_NAV } from "@/lib/navigation";
import styles from "../page.module.css";

export const metadata: Metadata = { title: "Your bag", alternates: { canonical: "/cart" } };

export default function CartPage() {
  return (
    <div className={styles.page}>
      <h1 className="display-3">Your bag</h1>
      <BagEmpty
        action={
          <ButtonLink href="/collections" prefetch={PREFETCH_NAV}>
            Continue shopping
          </ButtonLink>
        }
      />
    </div>
  );
}
