import type { ReactNode } from "react";
import { FREE_SHIPPING_NOTE } from "@/lib/site";
import styles from "./bag-empty.module.css";

/** The empty bag, in the drawer and on /cart. */
export function BagEmpty({ action }: { action: ReactNode }) {
  return (
    <div className={styles.empty}>
      <p className="body-lg">Your bag is empty.</p>
      {action}
      <p className={`body-sm ${styles.note}`}>{FREE_SHIPPING_NOTE}</p>
    </div>
  );
}
