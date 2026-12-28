"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Button, ButtonLink } from "@/components/ui/button";
import iconButton from "@/components/ui/icon-button.module.css";
import { CloseIcon, MinusIcon, PlusIcon } from "@/components/ui/icons";
import { Overlay } from "@/components/ui/overlay";
import { lineKey, MAX_QTY, type BagItem, type BagLine } from "@/lib/bag";
import { formatMoney, freeShippingRemainder, hasFreeShipping, subtotal } from "@/lib/bag-math";
import { filterLabels } from "@/lib/filters";
import { productHref } from "@/lib/product-href";
import { FREE_SHIPPING_NOTE } from "@/lib/site";
import styles from "./bag-drawer.module.css";
import { BagEmpty } from "./bag-empty";
import { useBag } from "./bag-provider";

export function BagDrawer() {
  const { isOpen, close, lines, catalogue, setQty, remove } = useBag();
  const title = useRef<HTMLHeadingElement>(null);
  const [message, setMessage] = useState("");
  // An old message must not be read out when the drawer opens again.
  useEffect(() => {
    if (!isOpen) return;
    return () => setMessage("");
  }, [isOpen]);

  // Every stored line is in the catalogue: restoreLines and the reducer see to it.
  const items = lines.map((line) => {
    const { name, price, colourways } = catalogue[line.slug]!;
    return { line, name, price, photo: colourways[line.colour]?.photo };
  });
  const total = subtotal(items.map(({ line, price }) => ({ price, qty: line.qty })));

  function changeQty(line: BagLine, name: string, qty: number) {
    if (qty < 1 || qty > MAX_QTY) return;
    setQty(line, qty);
    setMessage(`${name}: quantity ${qty}.`);
  }
  function removeLine(item: BagItem, name: string) {
    // The button that has focus is about to go.
    title.current?.focus();
    remove(item);
    setMessage(`${name} removed.`);
  }

  return (
    <Overlay open={isOpen} onClose={close} label="Your bag" className={styles.drawer}>
      <div className={styles.inner}>
        <div className={styles.top}>
          <h2 ref={title} tabIndex={-1} className={`title-1 ${styles.title}`}>
            Your bag
          </h2>
          <button type="button" className={iconButton.iconButton} aria-label="Close bag" onClick={close}>
            <CloseIcon />
          </button>
        </div>
        <p role="status" className="visually-hidden">
          {message}
        </p>
        {items.length === 0 ? (
          <div className={styles.body}>
            <BagEmpty
              action={
                <ButtonLink href="/collections" onClick={close}>
                  Shop collections
                </ButtonLink>
              }
            />
          </div>
        ) : (
          <>
            <ul className={`${styles.body} ${styles.lines}`} aria-label="Items in your bag">
              {items.map(({ line, name, price, photo }) => (
                <Line
                  key={lineKey(line)}
                  line={line}
                  name={name}
                  price={price}
                  photo={photo}
                  primary={Object.keys(catalogue[line.slug]!.colourways)[0] === line.colour}
                  onQty={(qty) => changeQty(line, name, qty)}
                  onRemove={() => removeLine(line, name)}
                  onNavigate={close}
                />
              ))}
            </ul>
            <div className={styles.summary}>
              <p className="body-sm">{shippingNote(total)}</p>
              <p className={styles.total}>
                <span>Subtotal</span> <span>{formatMoney(total)}</span>
              </p>
              <p className={`body-sm ${styles.muted}`}>Shipping and taxes are shown at checkout.</p>
              {/* Still a stop for the keyboard, so that the reason can be read. */}
              <Button aria-disabled="true" aria-describedby="checkout-note">
                Checkout
              </Button>
              <p id="checkout-note" className={`body-sm ${styles.muted}`}>
                Checkout opens in a later update.
              </p>
            </div>
          </>
        )}
      </div>
    </Overlay>
  );
}

function shippingNote(total: number): string {
  if (hasFreeShipping(total)) return "You have free shipping.";
  const away = freeShippingRemainder(total);
  // Exactly $150: nothing is left to the threshold, but it has to be passed.
  return away > 0 ? `You are ${formatMoney(away)} away from free shipping.` : FREE_SHIPPING_NOTE;
}

interface LineProps {
  line: BagLine;
  name: string;
  /** Cents, for one. */
  price: number;
  photo?: string;
  primary: boolean;
  onQty: (qty: number) => void;
  onRemove: () => void;
  onNavigate: () => void;
}

function Line({ line, name, price, photo, primary, onQty, onRemove, onNavigate }: LineProps) {
  const variant = `${filterLabels.colour[line.colour]} / ${filterLabels.size[line.size]}`;
  const full = `${name}, ${variant}`;
  return (
    <li className={styles.line}>
      {photo ? (
        <picture className={styles.picture}>
          <source type="image/avif" srcSet={`${photo}.avif`} />
          <img className={styles.photo} src={`${photo}.webp`} width={480} height={600} alt="" loading="lazy" decoding="async" />
        </picture>
      ) : (
        <span className={styles.photo} />
      )}
      <div className={styles.details}>
        <p className={styles.nameRow}>
          <Link href={productHref(line.slug, line.colour, primary)} className={styles.name} onClick={onNavigate}>
            {name}
          </Link>
          <span>{formatMoney(price * line.qty)}</span>
        </p>
        <p className={`body-sm ${styles.muted}`}>{variant}</p>
        <div className={styles.controls}>
          <div className={styles.stepper} role="group" aria-label={`Quantity of ${full}`}>
            <button
              type="button"
              className={iconButton.iconButton}
              aria-label="Decrease quantity"
              aria-disabled={line.qty <= 1}
              onClick={() => onQty(line.qty - 1)}
            >
              <MinusIcon />
            </button>
            <span className={styles.qty}>{line.qty}</span>
            <button
              type="button"
              className={iconButton.iconButton}
              aria-label="Increase quantity"
              aria-disabled={line.qty >= MAX_QTY}
              onClick={() => onQty(line.qty + 1)}
            >
              <PlusIcon />
            </button>
          </div>
          <button type="button" className={styles.remove} aria-label={`Remove ${full}`} onClick={onRemove}>
            Remove
          </button>
        </div>
      </div>
    </li>
  );
}
