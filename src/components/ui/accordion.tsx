import type { ReactNode } from "react";
import styles from "./accordion.module.css";
import { ChevronIcon } from "./icons";

/** Native disclosures: they work without JavaScript. */
export function Accordion({ items }: { items: { title: string; content: ReactNode }[] }) {
  return (
    <div className={styles.accordion}>
      {items.map(({ title, content }) => (
        <details key={title} className={styles.section}>
          <summary className={styles.summary}>
            {title}
            <ChevronIcon />
          </summary>
          <div className={styles.content}>{content}</div>
        </details>
      ))}
    </div>
  );
}
