import type { Metadata } from "next";
import { CartView } from "@/components/bag/cart-view";
import { SplitHeading } from "@/components/motion/split-heading";
import { productCards } from "@/components/product/product-cards";
import { ROW_SIZES } from "@/components/product/product-row";
import { pageMetadata } from "@/lib/metadata";
import { CONCEPT_NOTICE } from "@/lib/site";
import styles from "../page.module.css";

export const metadata: Metadata = pageMetadata({
  title: "Your bag",
  description: `The pieces in your bag, kept in this browser only. ${CONCEPT_NOTICE}`,
  path: "/cart",
});

export default function CartPage() {
  return (
    <div className={styles.page}>
      <SplitHeading as="h1" text="Your bag" className="display-3" />
      <CartView cards={productCards(ROW_SIZES)} />
    </div>
  );
}
