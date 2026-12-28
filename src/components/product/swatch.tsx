import type { Colour } from "@/data/types";
import styles from "./swatch.module.css";

/** Decorative: the name of the colour is always given in text beside it. `large` fills the width it is given. */
export function Swatch({ colour, large }: { colour: Colour; large?: boolean }) {
  return <span className={[styles.swatch, large && styles.large, styles[colour]].filter(Boolean).join(" ")} aria-hidden="true" />;
}
