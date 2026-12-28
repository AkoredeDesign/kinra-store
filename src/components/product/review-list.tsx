"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import styles from "./reviews.module.css";

const FIRST = 3;

export function ReviewList({ children }: { children: ReactNode[] }) {
  const [all, setAll] = useState(false);
  const firstNew = useRef<HTMLLIElement>(null);
  // The button that had focus is gone, so focus goes to where the list continues.
  useEffect(() => {
    if (all) firstNew.current?.focus({ preventScroll: true });
  }, [all]);

  return (
    <div className={styles.listing}>
      <ul className={styles.list} aria-label="Reviews">
        {children.slice(0, all ? undefined : FIRST).map((review, i) => (
          <li key={i} ref={i === FIRST ? firstNew : undefined} tabIndex={i === FIRST ? -1 : undefined}>
            {review}
          </li>
        ))}
      </ul>
      {!all && children.length > FIRST && (
        <Button variant="outline" onClick={() => setAll(true)}>
          Show all {children.length} reviews
        </Button>
      )}
    </div>
  );
}
