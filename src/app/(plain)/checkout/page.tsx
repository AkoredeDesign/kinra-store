import type { Metadata } from "next";
import { CheckoutView } from "@/components/checkout/checkout-view";
import { SplitHeading } from "@/components/motion/split-heading";
import { CHECKOUT_NOTICE, CONCEPT_NOTICE } from "@/lib/site";
import page from "../page.module.css";
import styles from "./checkout.module.css";

export const metadata: Metadata = { title: "Checkout", alternates: { canonical: "/checkout" } };

export default function CheckoutPage() {
  return (
    <div className={page.page}>
      <p role="note" className={styles.notice}>
        <strong>{CONCEPT_NOTICE}</strong> {CHECKOUT_NOTICE}
      </p>
      <SplitHeading as="h1" text="Checkout" className="display-3" />
      <CheckoutView />
    </div>
  );
}
