import Link from "next/link";
import type { ComponentProps } from "react";
import styles from "./button.module.css";

interface Look {
  variant?: "solid" | "outline";
  /** On black sections. */
  inverse?: boolean;
}

function look({ variant = "solid", inverse = false }: Look) {
  return [styles.button, styles[variant], inverse && styles.inverse].filter(Boolean).join(" ");
}

export function Button({ variant, inverse, ...props }: Look & Omit<ComponentProps<"button">, "className">) {
  return <button type="button" {...props} className={look({ variant, inverse })} />;
}

export function ButtonLink({ variant, inverse, ...props }: Look & Omit<ComponentProps<typeof Link>, "className">) {
  return <Link {...props} className={look({ variant, inverse })} />;
}
