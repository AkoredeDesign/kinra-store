import type { Colour } from "@/data/types";
import styles from "./swatch.module.css";

/** Decorative: the name of the colour is always given in text beside it. */
export function Swatch({ colour }: { colour: Colour }) {
  return <span className={`${styles.swatch} ${styles[colour]}`} aria-hidden="true" />;
}
