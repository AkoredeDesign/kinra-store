import type { Metadata } from "next";
import { CartView } from "@/components/bag/cart-view";
import { SplitHeading } from "@/components/motion/split-heading";
import { productCards } from "@/components/product/product-cards";
import { ROW_SIZES } from "@/components/product/product-row";
import styles from "../page.module.css";

export const metadata: Metadata = { title: "Your bag", alternates: { canonical: "/cart" } };

export default function CartPage() {
  return (
    <div className={styles.page}>
      <SplitHeading as="h1" text="Your bag" className="display-3" />
      <CartView cards={productCards(ROW_SIZES)} />
    </div>
  );
}
