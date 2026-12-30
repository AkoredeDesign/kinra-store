"use client";

import { useEffect, useId, useRef, useState, type FocusEvent, type KeyboardEvent } from "react";
import { useBag } from "@/components/bag/bag-provider";
import iconButton from "@/components/ui/icon-button.module.css";
import { BagIcon, CloseIcon } from "@/components/ui/icons";
import { Overlay } from "@/components/ui/overlay";
import type { Colour, Size } from "@/data/types";
import { filterLabels } from "@/lib/filters";
import styles from "./quick-add.module.css";

interface QuickAddProps {
  slug: string;
  name: string;
  /** The colourway the card is showing. */
  colour: Colour;
  soldOut: Size[];
}

const SIZES = Object.keys(filterLabels.size) as Size[];

/**
 * Lies over the photo of a card. With a pointer that hovers: a button that
 * opens the sizes inside the card. Without: a round button that opens them in a
 * sheet. CSS shows one of the two.
 */
export function QuickAdd({ slug, name, colour, soldOut }: QuickAddProps) {
  const id = useId();
  const { add, open } = useBag();
  const [pickerOpen, setPickerOpen] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const wrapper = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const label = `${name}, ${filterLabels.colour[colour]}`;

  useEffect(() => {
    if (!pickerOpen) return;
    function closeOutside(event: PointerEvent) {
      if (!wrapper.current?.contains(event.target as Node)) setPickerOpen(false);
    }
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, [pickerOpen]);

  function choose(size: Size) {
    // The bag returns focus to where it was: the button, as the sizes are about to go.
    if (pickerOpen) button.current?.focus();
    setPickerOpen(false);
    setSheetOpen(false);
    // When the bag already has the most it holds of this size, it opens and shows that.
    add({ slug, colour, size });
    open();
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.key !== "Escape" || !pickerOpen) return;
    setPickerOpen(false);
    button.current?.focus();
  }

  function onBlur(event: FocusEvent) {
    if (event.relatedTarget && !wrapper.current?.contains(event.relatedTarget)) setPickerOpen(false);
  }

  const chips = (
    <div role="group" aria-label={`Size of ${label}`} className={styles.chips}>
      {SIZES.map((size) => (
        <button key={size} type="button" className={styles.chip} disabled={soldOut.includes(size)} onClick={() => choose(size)}>
          {filterLabels.size[size]}
          {soldOut.includes(size) && <span className="visually-hidden"> Sold out</span>}
        </button>
      ))}
    </div>
  );

  return (
    <>
      <div className={styles.over} data-surface="dark" data-open={pickerOpen}>
        <div ref={wrapper} className={styles.hover} onKeyDown={onKeyDown} onBlur={onBlur}>
          <button
            ref={button}
            type="button"
            className={`${iconButton.iconButton} ${styles.round}`}
            aria-label={`Quick add: ${label}`}
            aria-expanded={pickerOpen}
            aria-controls={id}
            onClick={() => setPickerOpen(!pickerOpen)}
          >
            <BagIcon />
          </button>
          <div id={id} className={styles.picker} hidden={!pickerOpen}>
            {chips}
          </div>
        </div>
        <button
          type="button"
          className={`${iconButton.iconButton} ${styles.round}`}
          aria-label={`Quick add: ${label}`}
          aria-haspopup="dialog"
          onClick={(event) => {
            // Safari does not focus a clicked button, and focus returns to it.
            event.currentTarget.focus();
            setSheetOpen(true);
          }}
        >
          <BagIcon />
        </button>
      </div>
      <Overlay open={sheetOpen} onClose={() => setSheetOpen(false)} label={`Quick add: ${label}`} className={styles.sheet}>
        <div className={styles.inner}>
          <div className={styles.top}>
            <h2 className="title-2">Select a size</h2>
            <button type="button" className={iconButton.iconButton} aria-label="Close quick add" onClick={() => setSheetOpen(false)}>
              <CloseIcon />
            </button>
          </div>
          <p className={`body-sm ${styles.muted}`}>{label}</p>
          {chips}
        </div>
      </Overlay>
    </>
  );
}
