import styles from "./band.module.css";

/**
 * A black band of large words that slides by itself, in CSS. Decoration only:
 * the words repeat the activity links of the hero, so none of it is read out.
 * The second copy follows the first, so the loop has no visible join.
 */
export function Band({ words }: { words: string[] }) {
  return (
    <div className={styles.band} aria-hidden="true" data-band>
      {[0, 1].map((copy) => (
        <div key={copy} className={`display-3 ${styles.copy}`} aria-hidden={copy === 1 || undefined}>
          {/* Twice, so that a copy is wider than most screens. */}
          {[0, 1].map((set) => (
            <span key={set} className={styles.set}>
              {words.map((word) => (
                <span key={word} className={styles.word}>
                  {word}
                </span>
              ))}
            </span>
          ))}
        </div>
      ))}
    </div>
  );
}
