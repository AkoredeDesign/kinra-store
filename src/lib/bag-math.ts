/** All money in the bag is whole US cents. */

/** "Free shipping over $150": exactly $150 still pays (docs/kinra-brief.md). */
export const FREE_SHIPPING_OVER = 150_00;
export const SHIPPING_RATE = 10_00;

export function subtotal(lines: readonly { price: number; qty: number }[]): number {
  return lines.reduce((sum, { price, qty }) => sum + price * qty, 0);
}

export function hasFreeShipping(amount: number): boolean {
  return amount > FREE_SHIPPING_OVER;
}

/** 0 for an empty bag. */
export function shipping(amount: number): number {
  return amount === 0 || hasFreeShipping(amount) ? 0 : SHIPPING_RATE;
}

/** What is left up to the threshold: 0 at exactly $150, where shipping is not free yet. */
export function freeShippingRemainder(amount: number): number {
  return Math.max(0, FREE_SHIPPING_OVER - amount);
}

/** "$98", or "$98.50" when there are cents. */
export function formatMoney(cents: number): string {
  return `$${cents % 100 === 0 ? cents / 100 : (cents / 100).toFixed(2)}`;
}
