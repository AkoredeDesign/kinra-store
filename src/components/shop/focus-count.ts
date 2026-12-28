export const COUNT_ID = "piece-count";

/** For buttons that disappear when pressed: focus moves to the number of pieces instead of being lost. */
export function focusCount() {
  document.getElementById(COUNT_ID)?.focus({ preventScroll: true });
}
