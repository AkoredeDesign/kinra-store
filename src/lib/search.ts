import { collections } from "@/data/collections";
import type { Activity, CollectionSlug, Colour } from "@/data/types";

/* Shared by the overlay, which searches in the browser, and by /search on the server. */

/** The little that search needs to know about a product. A Product has it all. */
export interface Searchable {
  slug: string;
  name: string;
  collection: CollectionSlug;
  activities: Activity[];
  colourways: { colour: Colour }[];
}

/** Other words for a collection, as `words` below returns them. They count from MIN_SYNONYM letters: "m" is not yet "matching". */
const SYNONYMS: Record<string, CollectionSlug> = {
  tights: "leggings",
  top: "tops-and-bras",
  tee: "tops-and-bras",
  bra: "tops-and-bras",
  matching: "sets",
  coord: "sets",
  jacket: "layers",
  zip: "layers",
};
const MIN_SYNONYM = 2;
const IGNORED = ["a", "and", "for", "in", "the", "with"];
/** Someone who types a kind of piece wants that collection first. */
const SCORE = { collection: 8, firstName: 4, name: 2, other: 1 };

export const MAX_QUERY = 80;

/** Without extra spaces, and cut to a length that a heading can hold. */
export function cleanQuery(query: string): string {
  return query.replace(/\s+/g, " ").trim().slice(0, MAX_QUERY).trim();
}

export function searchHref(query: string): string {
  return `/search?q=${encodeURIComponent(cleanQuery(query))}`;
}

const plain = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
const letters = (text: string) => text.replace(/[^\p{L}\p{N}]/gu, "");

/** Lower case, without accents. "co-ord" becomes "coord". */
function words(text: string): string[] {
  return plain(text).split(/[\s,]+/).map(letters).filter(Boolean);
}

/** The words of a name or label: "high-waist" is found as "highwaist" and as "waist". */
function indexed(text: string): string[] {
  return [...words(text), ...plain(text).split(/[^\p{L}\p{N}]+/u).filter(Boolean)];
}

function scoreWord(item: Searchable, word: string): number {
  const starts = (text: string) => indexed(text).some((w) => w.startsWith(word));
  const collection = collections.find((c) => c.slug === item.collection);
  if (collection && (starts(collection.name) || starts(collection.slug))) return SCORE.collection;
  if (word.length >= MIN_SYNONYM && Object.entries(SYNONYMS).some(([synonym, slug]) => slug === item.collection && synonym.startsWith(word))) return SCORE.collection;
  const [first = "", ...rest] = item.name.split(" ");
  if (starts(first)) return SCORE.firstName;
  if (starts(rest.join(" "))) return SCORE.name;
  return [...item.activities, ...item.colourways.map((c) => c.colour)].some(starts) ? SCORE.other : 0;
}

export interface Found<T extends Searchable> {
  product: T;
  /** The colourway to show: the one that was asked for, or else the primary one. */
  colourway: T["colourways"][number];
}

/** Every word must match the start of a word. The collection that a word stands for comes first, then names; equals keep the order of the shop. */
export function searchProducts<T extends Searchable>(items: T[], query: string): Found<T>[] {
  const all = words(cleanQuery(query));
  const useful = all.filter((word) => !IGNORED.includes(word));
  const asked = (useful.length ? useful : all).map((word) => {
    // "jackets" finds what "jacket" does, but only when it finds nothing itself.
    const single = word.length > 3 && word.endsWith("s") ? word.slice(0, -1) : word;
    return items.some((item) => scoreWord(item, word)) ? word : single;
  });
  if (!asked.length) return [];
  return items
    .flatMap((product) => {
      const scores = asked.map((word) => scoreWord(product, word));
      if (scores.includes(0)) return [];
      const colourway = product.colourways.find((c) => asked.some((word) => c.colour.startsWith(word))) ?? product.colourways[0]!;
      return [{ product, colourway, score: scores.reduce((sum, score) => sum + score, 0) }];
    })
    .toSorted((a, b) => b.score - a.score)
    .map(({ product, colourway }) => ({ product, colourway }));
}

export function results(count: number): string {
  return `${count} ${count === 1 ? "result" : "results"}`;
}
