"use client";

import { useEffect, useEffectEvent, useRef } from "react";
import { Button } from "@/components/ui/Button";
import iconButton from "@/components/ui/icon-button.module.css";
import { CloseIcon } from "@/components/ui/icons";
import { Overlay } from "@/components/ui/overlay";
import { formatMoney, shippingNote } from "@/lib/bag-math";
import styles from "./bag-drawer.module.css";
import { BagEmpty } from "./bag-empty";
import { BagLineRow } from "./bag-line";
import { useBag } from "./bag-provider";
import { useBagLines } from "./use-bag-lines";

export function BagDrawer() {
  const { isOpen, close } = useBag();
  const { shown, sums, message, clearMessage, changeQty, removeLine } = useBagLines();
  const title = useRef<HTMLHeadingElement>(null);
  // An old message must not be read out when the drawer opens again.
  const onClosed = useEffectEvent(clearMessage);
  useEffect(() => {
    if (!isOpen) return;
    return () => onClosed();
  }, [isOpen]);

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
        {shown.length === 0 ? (
          <div className={styles.body}>
            <BagEmpty
              action={
                <Button href="/collections" onClick={close}>
                  Shop collections
                </Button>
              }
            />
          </div>
        ) : (
          <>
            <ul className={styles.body} aria-label="Items in your bag">
              {shown.map((item) => (
                <BagLineRow
                  key={item.key}
                  item={item}
                  onQty={(qty) => changeQty(item, qty)}
                  onRemove={() => {
                    // The button that has focus is about to go.
                    title.current?.focus();
                    removeLine(item);
                  }}
                  onNavigate={close}
                />
              ))}
            </ul>
            <div className={styles.summary}>
              <p className="body-sm">{shippingNote(sums.subtotal)}</p>
              <p className={styles.total}>
                <span>Subtotal</span> <span>{formatMoney(sums.subtotal)}</span>
              </p>
              <p className={`body-sm ${styles.muted}`}>Shipping is shown at checkout.</p>
              <Button href="/checkout" variant="solid" onClick={close}>
                Checkout
              </Button>
              <Button href="/cart" onClick={close}>
                View bag
              </Button>
            </div>
          </>
        )}
      </div>
    </Overlay>
  );
}
