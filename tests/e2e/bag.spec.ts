import { expect, test } from "@playwright/test";
import { products } from "../../src/data/products";
import { bagReducer, canAdd, emptyBag, MAX_QTY, restoreLines, type BagAction, type BagCatalogue, type BagItem } from "../../src/lib/bag";
import { formatMoney, freeShippingRemainder, hasFreeShipping, shipping, subtotal } from "../../src/lib/bag-math";

// No browser here: the pure parts of the bag.
const catalogue: BagCatalogue = Object.fromEntries(
  products.map((p) => [
    p.slug,
    { name: p.name, price: p.price * 100, colourways: Object.fromEntries(p.colourways.map((c) => [c.colour, { soldOut: c.soldOut }])) },
  ]),
);
const mira: BagItem = { slug: "mira", colour: "black", size: "m" };
const run = (...actions: BagAction[]) => actions.reduce((state, action) => bagReducer(state, action, catalogue), emptyBag);

test.describe("bag", { tag: "@smoke" }, () => {
  test("subtotal, shipping at the threshold, and what is left", () => {
    expect(subtotal([])).toBe(0);
    expect(subtotal([{ price: 98_00, qty: 2 }, { price: 58_00, qty: 1 }])).toBe(254_00);
    expect(shipping(0)).toBe(0);
    expect(shipping(98_00)).toBe(10_00);
    // Free from exactly $150 (Sola and Odessa together).
    expect([149_99, 150_00, 150_01].map(shipping)).toEqual([10_00, 0, 0]);
    expect([149_99, 150_00, 150_01].map(hasFreeShipping)).toEqual([false, true, true]);
    expect([0, 98_00, 149_99, 150_00, 200_00].map(freeShippingRemainder)).toEqual([150_00, 52_00, 1, 0, 0]);
    const priceOf = (slug: string) => products.find((p) => p.slug === slug)!.price * 100;
    const together = subtotal([{ price: priceOf("sola"), qty: 1 }, { price: priceOf("odessa"), qty: 1 }]);
    expect([together, shipping(together)]).toEqual([150_00, 0]);
    expect([98_00, 98_50, 5].map(formatMoney)).toEqual(["$98", "$98.50", "$0.05"]);
  });

  test("the same piece, colour and size share a line, up to 10", () => {
    const add: BagAction = { type: "add", item: mira };
    expect(run(add, add).lines).toEqual([{ ...mira, qty: 2 }]);
    expect(run(add, { type: "add", item: { ...mira, size: "s" } }, { type: "add", item: { ...mira, colour: "ivory" } }).lines).toHaveLength(3);
    const full = run(...Array.from({ length: MAX_QTY + 3 }, () => add));
    expect(full.lines).toEqual([{ ...mira, qty: 10 }]);
    expect(canAdd(full.lines, mira, catalogue)).toBe("full");
  });

  test("quantities stay between 1 and 10, and a line can be removed", () => {
    const add: BagAction = { type: "add", item: mira };
    const qty = (n: number) => run(add, { type: "setQty", item: mira, qty: n }).lines[0]?.qty;
    expect([0, -4, 1, 7, 10, 99, Number.NaN].map(qty)).toEqual([1, 1, 1, 7, 10, 10, 1]);
    expect(run(add, { type: "remove", item: mira }).lines).toEqual([]);
  });

  test("sold-out sizes and unknown pieces are never added", () => {
    const refused = [
      { ...mira, size: "xl" },
      { ...mira, colour: "graphite" },
      { ...mira, slug: "nope" },
      { ...mira, slug: "constructor" },
      { ...mira, size: "xxl" },
    ] as BagItem[];
    for (const item of refused) {
      expect(canAdd([], item, catalogue), JSON.stringify(item)).toBe("unavailable");
      expect(run({ type: "add", item }).lines).toEqual([]);
    }
  });

  test("a stored bag loses its stale and malformed lines", () => {
    const stored = [
      { ...mira, qty: 2 },
      { ...mira, qty: 9 },
      { ...mira, slug: "gone", qty: 1 },
      { ...mira, colour: "graphite", qty: 1 },
      { ...mira, size: "xxl", qty: 1 },
      { ...mira, size: "xl", qty: 1 },
      { ...mira, size: "s", qty: 50 },
      { ...mira, size: "l", qty: "3" },
      null,
      "text",
    ];
    expect(restoreLines(stored, catalogue)).toEqual([{ ...mira, qty: 10 }, { ...mira, size: "s", qty: 10 }]);
    for (const bad of [null, undefined, {}, "x", 3]) expect(restoreLines(bad, catalogue)).toEqual([]);
  });
});
