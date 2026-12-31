import type { Colour, Size } from "@/data/types";

/* The bag without React: what it holds and what may happen to it. */

export const BAG_STORAGE_KEY = "kinra-bag-v1";
export const MAX_QTY = 10;

export interface BagItem {
  slug: string;
  colour: Colour;
  size: Size;
}

export interface BagLine extends BagItem {
  qty: number;
}

export interface BagColourway {
  soldOut: Size[];
  /** Path of the front photo without its extension; missing until the photo exists. */
  photo?: string;
}

/** The little the bag needs to know about each product (made by src/lib/bag-catalogue.ts). */
export type BagCatalogue = Record<
  string,
  { name: string; /** Cents. */ price: number; colourways: Partial<Record<Colour, BagColourway>> }
>;

const SIZES: readonly string[] = ["xs", "s", "m", "l", "xl"] satisfies Size[];

export function lineKey({ slug, colour, size }: BagItem): string {
  return `${slug}/${colour}/${size}`;
}

/** False for a product, colour or size that does not exist, and for a sold-out size. */
export function isAvailable({ slug, colour, size }: BagItem, catalogue: BagCatalogue): boolean {
  if (!Object.hasOwn(catalogue, slug)) return false;
  const colourways = catalogue[slug]!.colourways;
  return Object.hasOwn(colourways, colour) && SIZES.includes(size) && !colourways[colour]!.soldOut.includes(size);
}

export type AddResult = "added" | "full" | "unavailable";

export function canAdd(lines: BagLine[], item: BagItem, catalogue: BagCatalogue): AddResult {
  if (!isAvailable(item, catalogue)) return "unavailable";
  const line = lines.find((l) => lineKey(l) === lineKey(item));
  return line && line.qty >= MAX_QTY ? "full" : "added";
}

const clampQty = (qty: number) => Math.min(MAX_QTY, Math.max(1, Math.trunc(qty)));

/** What was stored, without anything that is malformed or no longer in the shop. */
export function restoreLines(stored: unknown, catalogue: BagCatalogue): BagLine[] {
  if (!Array.isArray(stored)) return [];
  const lines = new Map<string, BagLine>();
  for (const line of stored as (Partial<BagLine> | null)[]) {
    if (typeof line?.slug !== "string" || typeof line.colour !== "string" || typeof line.size !== "string") continue;
    if (typeof line.qty !== "number" || !Number.isFinite(line.qty)) continue;
    const item: BagItem = { slug: line.slug, colour: line.colour, size: line.size };
    if (!isAvailable(item, catalogue)) continue;
    const before = lines.get(lineKey(item))?.qty ?? 0;
    lines.set(lineKey(item), { ...item, qty: clampQty(before + clampQty(line.qty)) });
  }
  return [...lines.values()];
}

export interface BagState {
  lines: BagLine[];
  /** False until the stored bag has been read: nothing is written before that. */
  loaded: boolean;
}

export const emptyBag: BagState = { lines: [], loaded: false };

export type BagAction =
  | { type: "load"; stored: unknown }
  | { type: "add"; item: BagItem }
  | { type: "setQty"; item: BagItem; qty: number }
  | { type: "remove"; item: BagItem }
  | { type: "clear" };

export function bagReducer(state: BagState, action: BagAction, catalogue: BagCatalogue): BagState {
  if (action.type === "load") return { lines: restoreLines(action.stored, catalogue), loaded: true };
  if (action.type === "clear") return { ...state, lines: [] };
  const { lines } = state;
  const key = lineKey(action.item);
  switch (action.type) {
    case "add": {
      if (canAdd(lines, action.item, catalogue) !== "added") return state;
      const { slug, colour, size } = action.item;
      return {
        ...state,
        lines: lines.some((l) => lineKey(l) === key)
          ? lines.map((l) => (lineKey(l) === key ? { ...l, qty: l.qty + 1 } : l))
          : [...lines, { slug, colour, size, qty: 1 }],
      };
    }
    case "setQty":
      if (!Number.isFinite(action.qty)) return state;
      return { ...state, lines: lines.map((l) => (lineKey(l) === key ? { ...l, qty: clampQty(action.qty) } : l)) };
    case "remove":
      return { ...state, lines: lines.filter((l) => lineKey(l) !== key) };
  }
}

/** A line with what is needed to show it. */
export interface DescribedLine {
  line: BagLine;
  name: string;
  /** Cents, for one. */
  price: number;
  photo?: string;
  primary: boolean;
}

/** Every stored line is in the catalogue: restoreLines and the reducer see to it. */
export function describeLine(line: BagLine, catalogue: BagCatalogue): DescribedLine {
  const { name, price, colourways } = catalogue[line.slug]!;
  return { line, name, price, photo: colourways[line.colour]?.photo, primary: Object.keys(colourways)[0] === line.colour };
}
