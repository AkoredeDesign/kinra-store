/** All money in the bag is whole US cents. */

/** Free at exactly $150 and above (docs/kinra-brief.md). */
export const FREE_SHIPPING_FROM = 150_00;
export const SHIPPING_RATE = 10_00;

export function subtotal(lines: readonly { price: number; qty: number }[]): number {
  return lines.reduce((sum, { price, qty }) => sum + price * qty, 0);
}

export function hasFreeShipping(amount: number): boolean {
  return amount >= FREE_SHIPPING_FROM;
}

/** 0 for an empty bag. */
export function shipping(amount: number): number {
  return amount === 0 || hasFreeShipping(amount) ? 0 : SHIPPING_RATE;
}

export interface Totals {
  subtotal: number;
  shipping: number;
  total: number;
}

export function totals(lines: readonly { price: number; qty: number }[]): Totals {
  const amount = subtotal(lines);
  return { subtotal: amount, shipping: shipping(amount), total: amount + shipping(amount) };
}

/** What is left up to the threshold: 0 once shipping is free. */
export function freeShippingRemainder(amount: number): number {
  return Math.max(0, FREE_SHIPPING_FROM - amount);
}

/** "$98", or "$98.50" when there are cents. */
export function formatMoney(cents: number): string {
  return `$${cents % 100 === 0 ? cents / 100 : (cents / 100).toFixed(2)}`;
}

export function formatShipping(cents: number): string {
  return cents === 0 ? "Free" : formatMoney(cents);
}

export function shippingNote(amount: number): string {
  if (hasFreeShipping(amount)) return "You have free shipping.";
  return `You are ${formatMoney(freeShippingRemainder(amount))} away from free shipping.`;
}
