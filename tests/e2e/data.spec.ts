import { expect, test } from "@playwright/test";
import { collections } from "../../src/data/collections";
import { products, sizes } from "../../src/data/products";
import { reviews, REVIEWS_LABEL } from "../../src/data/reviews";

/** docs/kinra-brief.md, typed out again on purpose. */
const BRIEF = [
  ["leggings", "Mira high-waist full length", 98, "black", "ivory"],
  ["leggings", "Sola 7/8", 92, "black", "champagne"],
  ["leggings", "Vesna flare", 104, "black", "graphite"],
  ["tops-and-bras", "Linea sports bra", 64, "black", "ivory"],
  ["tops-and-bras", "Odessa crop tank", 58, "ivory", "black"],
  ["tops-and-bras", "Calla long-sleeve", 78, "champagne", "black"],
  ["sets", "Ione bra and legging set", 148, "black", "ivory"],
  ["sets", "Thalia zip crop and short set", 138, "champagne", "black"],
  ["sets", "Elara bra and legging set", 158, "graphite", "ivory"],
  ["layers", "Noor zip jacket", 168, "black", "champagne"],
  ["layers", "Saskia jogger", 112, "graphite", "black"],
  ["layers", "Wren cover-up", 128, "ivory", "champagne"],
];

// Also as the start of a longer word (perfectly, breathability), except "eco".
const BANNED =
  /\b(?:sustainab|eco\b|recycl|organic|anti-?bacterial|quick-?dry|moisture|wicking|breathab|compression|clinical|proven|best|perfect|award)\w*/gi;

test.describe("data", { tag: "@smoke" }, () => {
  test("the 12 products match the brief, primary colourway first", () => {
    expect(products.map((p) => [p.collection, p.name, p.price, ...p.colourways.map((c) => c.colour)])).toEqual(BRIEF);
    expect(new Set(products.map((p) => p.slug)).size).toBe(12);
    expect(sizes).toEqual(["xs", "s", "m", "l", "xl"]);
  });

  test("activities and availability", () => {
    for (const product of products) {
      expect(product.activities.length, product.slug).toBeGreaterThan(0);
      for (const { colour, soldOut } of product.colourways) {
        expect(soldOut.length, `${product.slug} ${colour}`).toBeGreaterThan(0);
        expect(soldOut.length, `${product.slug} ${colour}`).toBeLessThan(sizes.length);
      }
    }
    for (const { slug, activities } of collections) {
      const own = new Set(products.filter((p) => p.collection === slug).flatMap((p) => p.activities));
      expect(new Set(activities), slug).toEqual(own);
    }
  });

  test("4 to 10 sample reviews for every product", () => {
    expect(REVIEWS_LABEL).toBe("Sample reviews, concept store");
    expect(Object.keys(reviews).sort()).toEqual(products.map((p) => p.slug).sort());
    for (const [slug, list] of Object.entries(reviews)) {
      expect(list.length, slug).toBeGreaterThanOrEqual(4);
      expect(list.length, slug).toBeLessThanOrEqual(10);
      for (const review of list) {
        expect([1, 2, 3, 4, 5]).toContain(review.rating);
        expect(review.author).toMatch(/^\p{L}+ \p{Lu}\.$/u);
      }
    }
  });

  test("no banned words in any copy", () => {
    // The check itself works.
    expect("Eco, perfectly breathable, BESTSELLER, anti-bacterial".match(BANNED)).toHaveLength(5);
    expect("second, become, recommend".match(BANNED)).toBeNull();
    expect(JSON.stringify({ products, collections, reviews }).match(BANNED) ?? []).toEqual([]);
  });
});
