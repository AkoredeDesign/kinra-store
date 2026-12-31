import type { BagLine } from "./bag";
import type { Totals } from "./bag-math";

/* The demo order. Only the number, the lines and the sums are ever kept, in this tab, until they have been shown. */

export const ORDER_STORAGE_KEY = "kinra-order-v1";

export interface OrderLine extends BagLine {
  name: string;
  /** Cents, for one. */
  price: number;
}

export interface Order extends Totals {
  number: string;
  lines: OrderLine[];
}

/** 32 characters, without 0, 1, I and O, which are easily mistaken. */
const CHARACTERS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function createOrderNumber(): string {
  return `KN-${Array.from(crypto.getRandomValues(new Uint8Array(6)), (byte) => CHARACTERS[byte % CHARACTERS.length]).join("")}`;
}

/** For a browser that blocks storage. */
let unsaved: Order | null = null;

export function saveOrder(order: Order) {
  try {
    sessionStorage.setItem(ORDER_STORAGE_KEY, JSON.stringify(order));
  } catch {
    unsaved = order;
  }
}

function isOrder(value: unknown): value is Order {
  const order = value as Partial<Order> | null;
  return (
    typeof order?.number === "string" &&
    [order.subtotal, order.shipping, order.total].every((sum) => typeof sum === "number") &&
    Array.isArray(order.lines) &&
    order.lines.every((line) => typeof line?.name === "string" && typeof line.price === "number" && typeof line.qty === "number")
  );
}

/** Reads the order and forgets it, so that it is shown once. */
export function takeOrder(): Order | null {
  let stored: unknown = unsaved;
  unsaved = null;
  try {
    stored ??= JSON.parse(sessionStorage.getItem(ORDER_STORAGE_KEY) ?? "null");
    sessionStorage.removeItem(ORDER_STORAGE_KEY);
  } catch {
    // Blocked or malformed: no order.
  }
  return isOrder(stored) ? stored : null;
}
