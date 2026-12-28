import styles from "./stars.module.css";

const STAR = "m12 3 2.7 5.8 6.3.8-4.6 4.4 1.2 6.3L12 17.2l-5.6 3.1 1.2-6.3L3 9.6l6.3-.8Z";

function Row({ filled }: { filled?: boolean }) {
  return (
    <svg className={styles.row} viewBox="0 0 120 24" width="90" height="18" aria-hidden="true" focusable="false">
      {[0, 24, 48, 72, 96].map((x) => (
        <path
          key={x}
          d={STAR}
          transform={`translate(${x} 0)`}
          fill={filled ? "currentColor" : "none"}
          stroke="currentColor"
          strokeWidth="1"
          strokeLinejoin="round"
        />
      ))}
    </svg>
  );
}

/** Five outlined stars, filled as far as the rating. Decorative: the rating is given in text beside it. */
export function Stars({ rating }: { rating: number }) {
  return (
    <span className={styles.stars} aria-hidden="true">
      <Row />
      <span className={styles.filled} style={{ width: `${(rating / 5) * 100}%` }}>
        <Row filled />
      </span>
    </span>
  );
}
