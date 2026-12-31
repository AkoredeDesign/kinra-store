import type { ReactNode } from "react";
import { Reveal } from "@/components/motion/reveal";
import { SplitHeading } from "@/components/motion/split-heading";
import { Button } from "@/components/ui/Button";
import { ECOM_ELEVATE, LAST_UPDATED, NEW_TAB, RELATED, type ContentPageCopy, type ContentSectionCopy } from "@/data/content";
import styles from "./ContentPage.module.css";

interface ContentPageProps {
  page: ContentPageCopy;
  /** The buttons at the end. The page itself is left out. */
  related?: ContentPageCopy[];
  /** Two columns from 1024px: the children place themselves (About only). */
  wide?: boolean;
  children: ReactNode;
}

/** Every text page: eyebrow, h1, intro, a readable column, and related pages. */
export function ContentPage({ page: { path, eyebrow, title, intro }, related = [], wide, children }: ContentPageProps) {
  const others = related.filter((other) => other.path !== path);
  return (
    <div className={styles.page}>
      <div className={styles.head}>
        <Reveal as="p" className={`label ${styles.eyebrow}`}>
          {eyebrow}
        </Reveal>
        <SplitHeading as="h1" text={title} className="display-2" />
        {intro && (
          <Reveal as="p" index={1} className={`body-lg ${styles.intro}`}>
            {intro}
          </Reveal>
        )}
      </div>
      <div className={wide ? styles.wide : styles.column}>{children}</div>
      {others.length > 0 && (
        <nav className={styles.related} aria-labelledby="related-title">
          <h2 id="related-title" className="title-2">
            {RELATED}
          </h2>
          <ul className={styles.buttons}>
            {others.map((other) => (
              <li key={other.path}>
                <Button href={other.path}>{other.title}</Button>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </div>
  );
}

/** An h2 with its paragraphs and lists; the children stand below them. */
export function ContentSection({ section: { title, body }, children }: { section: ContentSectionCopy; children?: ReactNode }) {
  return (
    <Reveal className={styles.section}>
      <h2 className="title-1">{title}</h2>
      {body.map((part) =>
        typeof part === "string" ? (
          <p key={part}>{part}</p>
        ) : (
          <ul key={part[0]} className={styles.list}>
            {part.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        ),
      )}
      {children}
    </Reveal>
  );
}

/** What a visitor must know about the concept store. */
export function Note({ children }: { children: string }) {
  return (
    <Reveal>
      <p className={styles.note}>{children}</p>
    </Reveal>
  );
}

export function LastUpdated() {
  return (
    <p className={`body-sm ${styles.muted}`}>
      {LAST_UPDATED.label} <time dateTime={LAST_UPDATED.iso}>{LAST_UPDATED.date}</time>
    </p>
  );
}

export function VisitEcomElevate() {
  return (
    <Button href={ECOM_ELEVATE.href} target="_blank" rel="noopener noreferrer">
      {ECOM_ELEVATE.label}
      <span className="visually-hidden"> {NEW_TAB}</span>
    </Button>
  );
}
