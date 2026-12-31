"use client";

import { useRouter } from "next/navigation";
import { useId, useLayoutEffect, useState } from "react";
import { BagEmpty } from "@/components/bag/bag-empty";
import { useBag } from "@/components/bag/bag-provider";
import { Button } from "@/components/ui/Button";
import { ChevronIcon } from "@/components/ui/icons";
import { describeLine } from "@/lib/bag";
import { formatMoney, totals } from "@/lib/bag-math";
import { createOrderNumber, saveOrder } from "@/lib/order";
import { CheckoutForm } from "./checkout-form";
import styles from "./checkout-view.module.css";
import { OrderLines, type OrderLineView } from "./order-lines";

/** Empty room until the stored bag has been read. */
export function CheckoutView() {
  const id = useId();
  const router = useRouter();
  const { loaded, lines, catalogue, clear } = useBag();
  const [open, setOpen] = useState(false);
  /** What was ordered: it stays on screen while the confirmation loads, as the bag is empty by then. */
  const [placed, setPlaced] = useState<OrderLineView[] | null>(null);
  const [visit, setVisit] = useState(0);

  // Next keeps a page that was left alive for a while, out of sight. Nothing
  // typed here may be there when the visitor comes back.
  useLayoutEffect(
    () => () => {
      setPlaced(null);
      setVisit((before) => before + 1);
    },
    [],
  );

  const shown = placed ?? lines.map((line) => describeLine(line, catalogue));
  const sums = totals(shown.map(({ line, price }) => ({ price, qty: line.qty })));

  function place() {
    if (placed || !shown.length) return;
    saveOrder({ number: createOrderNumber(), lines: shown.map(({ line, name, price }) => ({ ...line, name, price })), ...sums });
    setPlaced(shown);
    clear();
    router.replace("/checkout/confirmation");
  }

  if (!loaded || !shown.length) {
    return (
      <div className={styles.room} aria-busy={!loaded}>
        {loaded && <BagEmpty action={<Button href="/collections">Shop collections</Button>} />}
      </div>
    );
  }
  return (
    <div className={`${styles.room} ${styles.columns}`}>
      {/* First on phones, where it folds; at the right on wide screens, where it is always open. */}
      <section className={styles.summary} aria-labelledby={`${id}-title`} data-open={open}>
        <h2 id={`${id}-title`} className={`title-2 ${styles.title}`}>
          Order summary
        </h2>
        <button type="button" className={styles.toggle} aria-expanded={open} aria-controls={`${id}-lines`} onClick={() => setOpen(!open)}>
          <span>Order summary</span>
          <span className={styles.amount}>{formatMoney(sums.total)}</span>
          <ChevronIcon />
        </button>
        <div id={`${id}-lines`} className={styles.fold}>
          <div className={styles.lines}>
            <OrderLines lines={shown} sums={sums} />
          </div>
        </div>
      </section>
      <CheckoutForm key={visit} shipping={sums.shipping} onPlace={place} />
    </div>
  );
}
