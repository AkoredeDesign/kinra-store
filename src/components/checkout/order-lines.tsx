import { LinePhoto, variantLabel } from "@/components/bag/bag-line";
import { Sums } from "@/components/bag/sums";
import type { DescribedLine } from "@/lib/bag";
import { formatMoney, type Totals } from "@/lib/bag-math";
import { TAX_NOTE } from "@/lib/site";
import styles from "./order-lines.module.css";

export type OrderLineView = Pick<DescribedLine, "line" | "name" | "price" | "photo">;

/** The lines and the sums, to read only: beside the checkout form and on the confirmation. */
export function OrderLines({ lines, sums }: { lines: OrderLineView[]; sums: Totals }) {
  return (
    <div className={styles.order}>
      <ul className={styles.lines} aria-label="Items in the order">
        {lines.map(({ line, name, price, photo }) => (
          <li key={`${line.slug}/${line.colour}/${line.size}`} className={styles.line}>
            <LinePhoto photo={photo} />
            <div>
              <p className={styles.name}>{name}</p>
              <p className={`body-sm ${styles.muted}`}>{variantLabel(line)}</p>
              <p className={`body-sm ${styles.muted}`}>Quantity {line.qty}</p>
            </div>
            <p>{formatMoney(price * line.qty)}</p>
          </li>
        ))}
      </ul>
      <Sums sums={sums} />
      <p className={`body-sm ${styles.muted}`}>{TAX_NOTE}</p>
    </div>
  );
}
