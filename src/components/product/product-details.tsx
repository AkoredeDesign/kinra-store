import { ChevronIcon } from "@/components/ui/icons";
import type { Product } from "@/data/types";
import { SHIPPING_POLICY } from "@/lib/site";
import styles from "./product-details.module.css";

/** Native disclosures: they work without JavaScript. */
export function ProductDetails({ product: { fit, fabric, care } }: { product: Product }) {
  const sections = [
    { title: "Fit", lines: [fit] },
    { title: "Fabric", lines: [fabric] },
    { title: "Care", lines: [care] },
    { title: "Shipping and returns", lines: SHIPPING_POLICY },
  ];
  return (
    <div className={styles.details}>
      {sections.map(({ title, lines }) => (
        <details key={title} className={styles.section}>
          <summary className={styles.summary}>
            {title}
            <ChevronIcon />
          </summary>
          <div className={styles.content}>
            {lines.map((line) => (
              <p key={line}>{line}</p>
            ))}
          </div>
        </details>
      ))}
    </div>
  );
}
