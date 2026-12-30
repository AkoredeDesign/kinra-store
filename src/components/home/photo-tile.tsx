import Link from "next/link";
import type { ReactNode } from "react";
import styles from "./photo-tile.module.css";

interface PhotoTileProps {
  href: string;
  /** Fills the tile and gives it its shape. */
  photo: ReactNode;
  children: ReactNode;
}

/** Give this class to the photo: it grows slowly under the pointer. */
export const tilePhoto = styles.photo;

/** A photo that is a link, with its text over a dark scrim at the bottom. */
export function PhotoTile({ href, photo, children }: PhotoTileProps) {
  return (
    <Link href={href} className={styles.tile} data-reveal-image>
      {photo}
      <span className={styles.text}>{children}</span>
    </Link>
  );
}
