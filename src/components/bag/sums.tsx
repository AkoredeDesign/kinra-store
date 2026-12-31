import { formatMoney, formatShipping, type Totals } from "@/lib/bag-math";
import styles from "./sums.module.css";

/** Subtotal, shipping and total, on /cart, in the checkout and on the confirmation. */
export function Sums({ sums: { subtotal, shipping, total } }: { sums: Totals }) {
  return (
    <dl className={styles.sums}>
      <div>
        <dt>Subtotal</dt> <dd>{formatMoney(subtotal)}</dd>
      </div>
      <div>
        <dt>Shipping</dt> <dd>{formatShipping(shipping)}</dd>
      </div>
      <div className={styles.total}>
        <dt>Total</dt> <dd>{formatMoney(total)}</dd>
      </div>
    </dl>
  );
}
