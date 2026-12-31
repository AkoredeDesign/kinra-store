"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useBag } from "@/components/bag/bag-provider";
import { Button } from "@/components/ui/Button";
import type { Order } from "@/lib/order";
import { takeOrder } from "@/lib/order";
import styles from "./confirmation.module.css";
import { OrderLines } from "./order-lines";

/** Shows the order that was just placed, once. Without one it leads to the home page. */
export function Confirmation() {
  const router = useRouter();
  const { catalogue } = useBag();
  const [order, setOrder] = useState<Order | null>(null);
  const kept = useRef<Order | null>(null);
  const forget = useRef(0);
  const title = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    window.clearTimeout(forget.current);
    // `kept` is for React's second run of an effect in development.
    kept.current = takeOrder() ?? kept.current;
    if (kept.current) setOrder(kept.current);
    else router.replace("/");
    return () => {
      forget.current = window.setTimeout(() => {
        kept.current = null;
        setOrder(null);
      });
    };
  }, [router]);

  // The page has changed under the visitor's hands, so it says what it is.
  useEffect(() => {
    if (order) title.current?.focus({ preventScroll: true });
  }, [order]);

  if (!order) return <div className={styles.room} aria-busy="true" />;
  return (
    <div className={`${styles.room} ${styles.page}`}>
      <h1 ref={title} tabIndex={-1} className={`title-1 ${styles.title}`}>
        Thank you. This was a concept order.
      </h1>
      <p>
        Order number <strong className={styles.number}>{order.number}</strong>
      </p>
      <p>No order was placed. Nothing was charged or sent.</p>
      <div className={styles.order}>
        <OrderLines
          lines={order.lines.map(({ name, price, ...line }) => ({ line, name, price, photo: catalogue[line.slug]?.colourways[line.colour]?.photo }))}
          sums={order}
        />
      </div>
      <Button href="/collections">Continue shopping</Button>
    </div>
  );
}
