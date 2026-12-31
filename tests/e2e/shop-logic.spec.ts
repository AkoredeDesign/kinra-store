import { expect, test } from "@playwright/test";
import { products } from "../../src/data/products";
import { bagReducer, emptyBag, type BagCatalogue } from "../../src/lib/bag";
import { formatShipping, shippingNote, totals } from "../../src/lib/bag-math";
import { checkValues, emptyValues, fieldNames } from "../../src/lib/checkout";
import { favouritesReducer, noFavourites, restoreFavourites, type FavouritesAction } from "../../src/lib/favourites";
import { createOrderNumber } from "../../src/lib/order";
import { cleanQuery, MAX_QUERY, searchHref, searchProducts } from "../../src/lib/search";

// No browser here: the pure parts of favourites, search and the checkout.
const known = products.map((p) => p.slug);
const favourites = (...actions: FavouritesAction[]) => actions.reduce((state, action) => favouritesReducer(state, action, known), noFavourites);
const found = (query: string) => searchProducts(products, query).map(({ product }) => product.slug);
const inCollection = (slug: string) => products.filter((p) => p.collection === slug).map((p) => p.slug);

test.describe("shop logic", { tag: "@smoke" }, () => {
  test("totals, and shipping on both sides of $150", () => {
    expect(totals([])).toEqual({ subtotal: 0, shipping: 0, total: 0 });
    expect(totals([{ price: 149_99, qty: 1 }])).toEqual({ subtotal: 149_99, shipping: 10_00, total: 159_99 });
    expect(totals([{ price: 92_00, qty: 1 }, { price: 58_00, qty: 1 }])).toEqual({ subtotal: 150_00, shipping: 0, total: 150_00 });
    expect([0, 10_00].map(formatShipping)).toEqual(["Free", "$10"]);
    expect([98_00, 150_00].map(shippingNote)).toEqual(["You are $52 away from free shipping.", "You have free shipping."]);
  });

  test("clearing the bag keeps it loaded, so that the empty bag is stored", () => {
    const catalogue: BagCatalogue = { mira: { name: "Mira", price: 98_00, colourways: { black: { soldOut: [] } } } };
    const full = bagReducer({ ...emptyBag, loaded: true }, { type: "add", item: { slug: "mira", colour: "black", size: "m" } }, catalogue);
    expect(full.lines).toHaveLength(1);
    expect(bagReducer(full, { type: "clear" }, catalogue)).toEqual({ lines: [], loaded: true });
  });

  test("favourites: toggle, clear, and a stored list without stale entries", () => {
    const [mira, noor] = [{ type: "toggle", slug: "mira" }, { type: "toggle", slug: "noor" }] as const;
    expect(noFavourites.loaded).toBe(false);
    expect(favourites(mira, noor).slugs).toEqual(["mira", "noor"]);
    expect(favourites(mira, noor, mira).slugs).toEqual(["noor"]);
    expect(favourites({ type: "toggle", slug: "gone" }).slugs).toEqual([]);
    expect(favourites({ type: "load", stored: ["mira"] }, { type: "clear" })).toEqual({ slugs: [], loaded: true });
    expect(restoreFavourites(["noor", "gone", "mira", "noor", 3, null, "constructor"], known)).toEqual(["noor", "mira"]);
    for (const bad of [null, undefined, {}, "mira", 3]) expect(restoreFavourites(bad, known)).toEqual([]);
  });

  test("search: ranking, the collection first, then names", () => {
    expect(found("mira")).toEqual(["mira"]);
    // The collection, then the two sets with the word in their name.
    expect(found("legg")).toEqual(["mira", "sola", "vesna", "ione", "elara"]);
    expect(found("leggings")).toEqual(["mira", "sola", "vesna"]);
    expect(found("bra")).toEqual(["linea", "odessa", "calla", "ione", "elara"]);
    expect(found("zip")).toEqual(["noor", "saskia", "wren", "thalia"]);
    for (const [query, collection] of [["set", "sets"], ["layer", "layers"], ["top", "tops-and-bras"], ["tops-and-bras", "tops-and-bras"]] as const) {
      expect(found(query).slice(0, 3), query).toEqual(inCollection(collection));
    }
    // The start of the piece's own name comes before a word inside another: Calla, then the crops and the cover-up.
    expect(found("c").filter((slug) => !inCollection("sets").includes(slug))[0]).toBe("calla");
    // Every word counts.
    expect(found("black leggings")).toEqual(["mira", "sola", "vesna"]);
    expect(found("graphite leggings")).toEqual(["vesna"]);
    expect(found("mira jacket")).toEqual([]);
    expect(found("tops and bras")).toEqual(inCollection("tops-and-bras"));
    expect(found("run")).toEqual(products.filter((p) => p.activities.includes("run")).map((p) => p.slug));
  });

  test("search: synonyms", () => {
    for (const [query, collection] of [
      ["tights", "leggings"],
      ["top", "tops-and-bras"],
      ["tee", "tops-and-bras"],
      ["tees", "tops-and-bras"],
      ["matching", "sets"],
      ["co-ord", "sets"],
      ["coords", "sets"],
      ["jacket", "layers"],
      ["jackets", "layers"],
    ] as const) {
      expect(found(query).toSorted(), query).toEqual(inCollection(collection).toSorted());
    }
    expect(found("jacket")[0]).toBe("noor");
  });

  test("search: synonyms count from two letters", () => {
    // "m" is not yet "matching", which would put the sets first.
    expect(found("m")[0]).toBe("mira");
    expect(found("mi")).toEqual(["mira"]);
    expect(found("ma")).toEqual(inCollection("sets"));
  });

  test("search: case, accents, spaces and odd input", () => {
    expect(found("MÍRA")).toEqual(["mira"]);
    expect(found("  Élara  ")).toEqual(["elara"]);
    expect(found("high-waist")).toEqual(["mira"]);
    expect(found("7/8")).toEqual(["sola"]);
    for (const nothing of ["", "   ", "???", "xyzzy", "constructor", "(", "\\"]) expect(found(nothing), nothing).toEqual([]);
    expect(cleanQuery(` a   b `)).toBe("a b");
    expect(cleanQuery("x".repeat(500))).toHaveLength(MAX_QUERY);
    expect(searchHref(" zip & co ")).toBe("/search?q=zip%20%26%20co");
  });

  test("search: shows the colourway that was asked for", () => {
    const shown = (query: string) => searchProducts(products, query).map(({ product, colourway }) => `${product.slug} ${colourway.colour}`);
    expect(shown("mira")).toEqual(["mira black"]);
    expect(shown("ivory leggings")).toEqual(["mira ivory"]);
  });

  test("the order number: KN- and 6 characters that are hard to mistake", () => {
    const numbers = Array.from({ length: 200 }, createOrderNumber);
    for (const number of numbers) expect(number).toMatch(/^KN-[A-HJ-NP-Z2-9]{6}$/);
    expect(new Set(numbers).size).toBe(200);
  });

  test("the checkout form asks for all but the apartment, and for a real form of address", () => {
    expect(Object.keys(checkValues(emptyValues))).toEqual(fieldNames.filter((field) => field !== "apartment"));
    const filled = Object.fromEntries(fieldNames.map((field) => [field, "x"])) as typeof emptyValues;
    for (const email of ["x", "a@b", "a b@c.de", "@c.de", "a@c."]) expect(Object.keys(checkValues({ ...filled, email })), email).toEqual(["email"]);
    for (const email of ["a@b.co", " a.b+c@d.e.uk "]) expect(checkValues({ ...filled, email }), email).toEqual({});
    expect(Object.keys(checkValues({ ...filled, email: "a@b.co", city: "  " }))).toEqual(["city"]);
  });
});
