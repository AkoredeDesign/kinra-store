import type { Review } from "@/data/types";

export interface ReviewSummary {
  /** To one decimal, as shown. */
  average: string;
  fit: Record<Review["fit"], number>;
}

export function summarise(reviews: Review[]): ReviewSummary {
  const total = reviews.reduce((sum, { rating }) => sum + rating, 0);
  const fit: ReviewSummary["fit"] = { "runs small": 0, "true to size": 0, "runs large": 0 };
  for (const review of reviews) fit[review.fit] += 1;
  return { average: (total / Math.max(1, reviews.length)).toFixed(1), fit };
}
