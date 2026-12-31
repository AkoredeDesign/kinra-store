"use client";

import { useState } from "react";
import iconButton from "@/components/ui/icon-button.module.css";
import { HeartIcon } from "@/components/ui/icons";
import styles from "./favourite-button.module.css";
import { useFavourites } from "./favourites-provider";

interface FavouriteButtonProps {
  slug: string;
  /** The full name: the label uses its first word, which is the name of the piece. */
  name: string;
  /** "photo": a glass circle over the top right corner of a card. "outline": beside Add to bag. */
  look: "photo" | "outline";
}

export function FavouriteButton({ slug, name, look }: FavouriteButtonProps) {
  const { slugs, toggle } = useFavourites();
  // Only a press pops, not a heart that was already filled when the page opened.
  const [pop, setPop] = useState(false);
  const saved = slugs.includes(slug);
  const piece = name.split(" ")[0]!;
  return (
    <button
      type="button"
      className={`${iconButton.iconButton} ${styles.heart} ${styles[look]}`}
      aria-pressed={saved}
      aria-label={saved ? `Remove ${piece} from favourites` : `Add ${piece} to favourites`}
      data-pop={pop}
      data-surface={look === "photo" ? "dark" : undefined}
      onClick={() => {
        setPop(!saved);
        toggle(slug, piece);
      }}
    >
      <HeartIcon />
    </button>
  );
}
