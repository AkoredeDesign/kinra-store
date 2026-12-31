"use client";

import { useRouter } from "next/navigation";
import { startTransition, useEffect, useId, useOptimistic, useRef, useState } from "react";
import { useBag } from "@/components/bag/bag-provider";
import { FavouriteButton } from "@/components/favourites/favourite-button";
import { Button } from "@/components/ui/Button";
import type { Colour, Colourway, Size } from "@/data/types";
import { MAX_QTY } from "@/lib/bag";
import { filterLabels } from "@/lib/filters";
import { motionLimits } from "@/lib/motion";
import { productHref } from "@/lib/product-href";
import styles from "./buy-box.module.css";
import { SizeGuide } from "./size-guide";
import { Swatch } from "./swatch";

interface BuyBoxProps {
  slug: string;
  name: string;
  price: number;
  colourways: Colourway[];
  /** What the server read from the address. */
  colour: Colour;
  sizes: Size[];
}

/**
 * True while neither the main button nor the footer is on screen, and the
 * photos have left the lower two thirds of it: so while the stage is mostly in
 * view, and whenever the bar could cover its thumbnails, there is no bar.
 */
function useStickyBar() {
  const button = useRef<HTMLButtonElement>(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const footer = document.querySelector("footer");
    const gallery = document.querySelector("[data-gallery]");
    if (!button.current) return;
    const onScreen = new Set<Element>();
    if (gallery) onScreen.add(gallery);
    function report(entries: IntersectionObserverEntry[]) {
      for (const { target, isIntersecting } of entries) {
        if (isIntersecting) onScreen.add(target);
        else onScreen.delete(target);
      }
      setShown(onScreen.size === 0);
    }
    const observer = new IntersectionObserver(report);
    observer.observe(button.current);
    if (footer) observer.observe(footer);
    const lower = new IntersectionObserver(report, { rootMargin: "-33% 0px 0px 0px" });
    if (gallery) lower.observe(gallery);
    return () => {
      observer.disconnect();
      lower.disconnect();
      setShown(false);
    };
  }, []);
  return { button, shown };
}

export function BuyBox({ slug, name, price, colourways, colour: applied, sizes }: BuyBoxProps) {
  const id = useId();
  const router = useRouter();
  const { add, open } = useBag();
  // The swatches and sizes answer at once; the photos follow when the server has.
  const [colour, setOptimistic] = useOptimistic(applied);
  const [size, setSize] = useState<Size | null>(null);
  const [message, setMessage] = useState("");
  const [added, setAdded] = useState(false);
  const sizeGroup = useRef<HTMLDivElement>(null);
  const { button, shown } = useStickyBar();

  const soldOut = colourways.find((c) => c.colour === colour)?.soldOut ?? [];
  // A size that this colour does not have is no longer chosen.
  const chosen = size && !soldOut.includes(size) ? size : null;

  // "Added" stays for a moment, then the bag opens.
  useEffect(() => {
    if (!added) return;
    const timer = window.setTimeout(() => {
      setAdded(false);
      open();
    }, motionLimits.addedLabelMs);
    return () => {
      window.clearTimeout(timer);
      setAdded(false);
    };
  }, [added, open]);

  function changeColour(next: Colour) {
    if (next === colour) return;
    setMessage("");
    startTransition(() => {
      setOptimistic(next);
      router.replace(productHref(slug, next, colourways[0]?.colour === next), { scroll: false });
    });
  }

  function addToBag(from: HTMLButtonElement) {
    if (added) return;
    if (!chosen) {
      setMessage("Select a size");
      sizeGroup.current?.focus();
      return;
    }
    // Safari does not focus a clicked button, and the bag returns focus to it.
    from.focus();
    const result = add({ slug, colour, size: chosen });
    if (result === "added") {
      setMessage("");
      setAdded(true);
    } else {
      setMessage(result === "full" ? `Your bag already has ${MAX_QTY} of this size, the most it holds.` : "This size is sold out.");
    }
  }

  const label = added ? "Added" : "Add to bag";
  return (
    <div className={styles.box}>
      <div className={styles.field}>
        <p id={`${id}-colour`} className="label">
          Colour
        </p>
        <div role="group" aria-labelledby={`${id}-colour`} className={styles.swatches}>
          {colourways.map((c) => (
            <button
              key={c.colour}
              type="button"
              className={styles.swatch}
              aria-pressed={c.colour === colour}
              onClick={() => changeColour(c.colour)}
            >
              <Swatch colour={c.colour} />
              {filterLabels.colour[c.colour]}
            </button>
          ))}
        </div>
      </div>

      <div className={styles.field}>
        <div className={styles.sizeTop}>
          <p id={`${id}-size`} className="label">
            Size
          </p>
          <SizeGuide />
        </div>
        <div
          ref={sizeGroup}
          role="radiogroup"
          aria-labelledby={`${id}-size`}
          aria-describedby={`${id}-message`}
          tabIndex={-1}
          className={styles.sizes}
        >
          {sizes.map((s) => {
            const gone = soldOut.includes(s);
            return (
              <label key={s} className={styles.size}>
                <input
                  type="radio"
                  name={`${id}-size`}
                  value={s}
                  className={styles.radio}
                  disabled={gone}
                  checked={chosen === s}
                  onChange={() => {
                    setSize(s);
                    setMessage("");
                  }}
                />
                {filterLabels.size[s]}
                {gone && <span className="visually-hidden"> Sold out</span>}
              </label>
            );
          })}
        </div>
        <p id={`${id}-message`} aria-live="polite" className={`body-sm ${styles.message}`}>
          {message}
        </p>
      </div>

      <div className={styles.add}>
        <Button ref={button} variant="solid" icon="bag" aria-describedby={`${id}-message`} onClick={(event) => addToBag(event.currentTarget)}>
          <span aria-live="polite">{label}</span>
        </Button>
        <FavouriteButton slug={slug} name={name} look="outline" />
      </div>

      <div className={styles.bar} data-sticky-bar={shown ? "shown" : "hidden"}>
        <span className="title-2">${price}</span>
        <Button variant="solid" icon="bag" aria-describedby={`${id}-message`} onClick={(event) => addToBag(event.currentTarget)}>
          <span aria-live="polite">{label}</span>
        </Button>
      </div>
    </div>
  );
}
