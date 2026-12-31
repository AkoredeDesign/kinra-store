"use client";

import { useRef, useState } from "react";
import { Reveal } from "@/components/motion/reveal";
import type { NamedCard } from "@/components/product/product-cards";
import row from "@/components/product/product-row.module.css";
import { Button } from "@/components/ui/Button";
import { formatMoney, formatShipping, shippingNote } from "@/lib/bag-math";
import { TAX_NOTE } from "@/lib/site";
import { BagEmpty } from "./bag-empty";
import { BagLineRow } from "./bag-line";
import { useBag } from "./bag-provider";
import styles from "./cart-view.module.css";
import { useBagLines } from "./use-bag-lines";

const SUGGESTIONS = 4;

/** Pieces that are not in the bag when the page opens. They stay the same while the bag changes. */
function Suggestions({ cards }: { cards: NamedCard[] }) {
  const { lines } = useBag();
  const [chosen] = useState(() => {
    const inBag = (card: NamedCard) => lines.some((line) => line.slug === card.slug);
    return [...cards.filter((card) => !inBag(card)), ...cards.filter(inBag)].slice(0, SUGGESTIONS);
  });
  return (
    <section className={styles.suggestions} aria-labelledby="suggestions-title">
      <h2 id="suggestions-title" className="title-1">
        You may also like
      </h2>
      <ul className={row.grid} aria-label="You may also like">
        {chosen.map(({ slug, card }, i) => (
          <li key={slug}>
            <Reveal index={i}>{card}</Reveal>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** The bag on its own page: the same state as the drawer. Empty room until the stored bag has been read. */
export function CartView({ cards }: { cards: NamedCard[] }) {
  const { loaded } = useBag();
  const { shown, sums, message, changeQty, removeLine } = useBagLines();
  const region = useRef<HTMLElement>(null);

  return (
    <section ref={region} tabIndex={-1} aria-label="Items and summary" className={styles.view} aria-busy={!loaded}>
      <p role="status" className="visually-hidden">
        {message}
      </p>
      {loaded && shown.length === 0 && <BagEmpty action={<Button href="/collections">Shop collections</Button>} />}
      {shown.length > 0 && (
        <>
          <div className={styles.columns}>
            <ul className={styles.lines} aria-label="Items in your bag">
              {shown.map((item) => (
                <BagLineRow
                  key={item.key}
                  item={item}
                  onQty={(qty) => changeQty(item, qty)}
                  onRemove={() => {
                    // The button that has focus is about to go.
                    region.current?.focus({ preventScroll: true });
                    removeLine(item);
                  }}
                />
              ))}
            </ul>
            <section className={styles.summary} aria-labelledby="summary-title">
              <h2 id="summary-title" className="title-2">
                Summary
              </h2>
              <p className="body-sm">{shippingNote(sums.subtotal)}</p>
              <dl className={styles.sums}>
                <div>
                  <dt>Subtotal</dt> <dd>{formatMoney(sums.subtotal)}</dd>
                </div>
                <div>
                  <dt>Shipping</dt> <dd>{formatShipping(sums.shipping)}</dd>
                </div>
                <div className={styles.total}>
                  <dt>Total</dt> <dd>{formatMoney(sums.total)}</dd>
                </div>
              </dl>
              <p className={`body-sm ${styles.muted}`}>{TAX_NOTE}</p>
              <Button href="/checkout" variant="solid">
                Checkout
              </Button>
              <Button href="/collections">Continue shopping</Button>
            </section>
          </div>
          <Suggestions cards={cards} />
        </>
      )}
    </section>
  );
}
