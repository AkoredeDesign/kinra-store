import { REVIEWS_LABEL } from "@/data/reviews";
import type { Review } from "@/data/types";
import { filterLabels } from "@/lib/filters";
import { summarise } from "@/lib/reviews";
import { ReviewList } from "./review-list";
import styles from "./reviews.module.css";
import { Stars } from "./stars";

export function Reviews({ reviews }: { reviews: Review[] }) {
  if (!reviews.length) return null;
  const { average, fit } = summarise(reviews);
  return (
    <section className={styles.section} aria-labelledby="reviews-title">
      <div className={styles.summary}>
        <h2 id="reviews-title" className="display-3">
          Reviews
        </h2>
        <p className={`body-sm ${styles.muted}`}>{REVIEWS_LABEL}</p>
        <p className={styles.average}>
          <span className="title-1">{average}</span> <span>out of 5</span> <Stars rating={Number(average)} />
        </p>
        <p className="body-sm">
          {reviews.length} {reviews.length === 1 ? "review" : "reviews"}
        </p>
        <p className="body-sm">
          Runs small: {fit["runs small"]}, True to size: {fit["true to size"]}, Runs large: {fit["runs large"]}
        </p>
      </div>
      <ReviewList>
        {reviews.map(({ author, rating, title, body, size, fit: reviewFit }) => (
          <article key={`${author} ${title}`} className={styles.review}>
            <p className={styles.rating}>
              <Stars rating={rating} />
              <span className="visually-hidden">{rating} out of 5</span>
            </p>
            <h3 className="title-2">{title}</h3>
            <p>{body}</p>
            <p className={`body-sm ${styles.muted}`}>
              {author} Size {filterLabels.size[size]}, {reviewFit}.
            </p>
          </article>
        ))}
      </ReviewList>
    </section>
  );
}
