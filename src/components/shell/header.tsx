"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { useBag } from "@/components/bag/bag-provider";
import { useFavourites } from "@/components/favourites/favourites-provider";
import iconButton from "@/components/ui/icon-button.module.css";
import { BagIcon, HeartIcon, MenuIcon, SearchIcon } from "@/components/ui/icons";
import { mainLinks, PREFETCH_NAV } from "@/lib/navigation";
import type { Searchable } from "@/lib/search";
import styles from "./header.module.css";
import { MobileMenu } from "./mobile-menu";
import { SearchOverlay } from "./search-overlay";

/** "dark" and "glass-light" are glass over a dark or a bright first panel; "light" is always solid. */
export type HeaderTone = "dark" | "glass-light" | "light";

/** True once the [data-hero-panel] has scrolled up past the header. */
function usePastPanel(tone: HeaderTone) {
  const ref = useRef<HTMLElement>(null);
  const [past, setPast] = useState(false);
  useEffect(() => {
    const panel = document.querySelector("[data-hero-panel]");
    if (tone === "light" || !ref.current || !panel) return;
    const bottom = Math.round(ref.current.getBoundingClientRect().bottom);
    const observer = new IntersectionObserver((entries) => setPast(!entries.at(-1)?.isIntersecting), {
      rootMargin: `-${bottom}px 0px 0px 0px`,
    });
    observer.observe(panel);
    return () => observer.disconnect();
  }, [tone]);
  return { ref, past };
}

export function Header({ tone, searchIndex }: { tone: HeaderTone; searchIndex: Searchable[] }) {
  const bag = useBag();
  const saved = useFavourites().slugs.length;
  const { ref, past } = usePastPanel(tone);
  const [overlay, setOverlay] = useState<"menu" | "search" | null>(null);
  const solid = tone === "light" || past;

  // Safari does not focus a clicked button, and focus returns to the element
  // that had it when an overlay opened.
  const opener = (open: () => void) => (event: MouseEvent<HTMLButtonElement>) => {
    event.currentTarget.focus();
    open();
  };

  return (
    <>
      <header ref={ref} className={styles.pill} data-tone={tone} data-solid={solid} data-surface={tone === "dark" && !solid ? "dark" : undefined}>
        <Link href="/" className={`wordmark-nav ${styles.home}`} aria-label="Kinra, home">
          KINRA
        </Link>
        <nav aria-label="Main" className={styles.nav}>
          <ul className={styles.links}>
            {mainLinks.map(({ label, href }) => (
              <li key={href}>
                <Link href={href} prefetch={PREFETCH_NAV} className={styles.link}>
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className={styles.actions}>
          <button
            type="button"
            className={iconButton.iconButton}
            aria-label="Search"
            aria-haspopup="dialog"
            onClick={opener(() => setOverlay("search"))}
          >
            <SearchIcon />
          </button>
          <Link href="/favourites" className={iconButton.iconButton} aria-label={saved > 0 ? `Favourites, ${saved} ${saved === 1 ? "piece" : "pieces"}` : "Favourites"}>
            <HeartIcon />
            {saved > 0 && <span className={styles.badge}>{saved}</span>}
          </Link>
          <button
            type="button"
            className={iconButton.iconButton}
            aria-label={bag.count > 0 ? `Bag, ${bag.count} ${bag.count === 1 ? "item" : "items"}` : "Bag"}
            aria-haspopup="dialog"
            onClick={opener(bag.open)}
          >
            <BagIcon />
            {bag.count > 0 && <span className={styles.badge}>{bag.count > 99 ? "99+" : bag.count}</span>}
          </button>
          <button
            type="button"
            className={`${iconButton.iconButton} ${styles.menuButton}`}
            aria-label="Menu"
            aria-haspopup="dialog"
            aria-expanded={overlay === "menu"}
            onClick={opener(() => setOverlay("menu"))}
          >
            <MenuIcon />
          </button>
        </div>
      </header>
      <MobileMenu open={overlay === "menu"} onClose={() => setOverlay(null)} />
      <SearchOverlay index={searchIndex} open={overlay === "search"} onClose={() => setOverlay(null)} />
    </>
  );
}
