import type { Activity, Colour, Colourway, Product, Size } from "@/data/types";

/* Shared by the server (reads the address, filters) and the filter bar (writes the address). */

export type Sort = "featured" | "price-asc" | "price-desc";

export interface Filters {
  activity: Activity[];
  colour: Colour[];
  size: Size[];
  sort: Sort;
}
export type FilterGroup = "activity" | "colour" | "size";

export const filterLabels = {
  activity: { run: "Run", studio: "Studio", train: "Train", rest: "Rest" } satisfies Record<Activity, string>,
  colour: { black: "Black", ivory: "Ivory", champagne: "Champagne", graphite: "Graphite" } satisfies Record<Colour, string>,
  size: { xs: "XS", s: "S", m: "M", l: "L", xl: "XL" } satisfies Record<Size, string>,
  sort: { featured: "Featured", "price-asc": "Price low to high", "price-desc": "Price high to low" } satisfies Record<Sort, string>,
};
export const groupLabels = { activity: "Activity", colour: "Colour", size: "Size", sort: "Sort" };
export const filterGroups: FilterGroup[] = ["activity", "colour", "size"];

export type SearchParams = Record<string, string | string[] | undefined>;

/** Accepts ?colour=black,ivory and ?colour=black&colour=ivory. Unknown values are ignored. */
export function parseFilters(params: SearchParams): Filters {
  function read<T extends string>(name: string, labels: Record<T, string>): T[] {
    const given = [params[name] ?? []].flat().flatMap((value) => value.toLowerCase().split(","));
    return (Object.keys(labels) as T[]).filter((value) => given.includes(value));
  }
  return {
    activity: read("activity", filterLabels.activity),
    colour: read("colour", filterLabels.colour),
    size: read("size", filterLabels.size),
    sort: read("sort", filterLabels.sort)[0] ?? "featured",
  };
}

export function filtersHref(path: string, { activity, colour, size, sort }: Filters): string {
  const query = Object.entries({ activity, colour, size, sort: sort === "featured" ? [] : [sort] })
    .filter(([, values]) => values.length)
    .map(([name, values]) => `${name}=${values.join(",")}`)
    .join("&");
  return query ? `${path}?${query}` : path;
}

export function withoutFilters({ sort }: Filters): Filters {
  return { activity: [], colour: [], size: [], sort };
}

export interface Match {
  product: Product;
  /** The colourway to show: the first one that matches. */
  colourway: Colourway;
}

/**
 * Any value within a group, every group together. Colour and size must be met
 * by the same colourway, and a sold-out size does not count.
 */
export function findProducts(products: Product[], { activity, colour, size, sort }: Filters): Match[] {
  const matches = products.flatMap((product) => {
    if (activity.length && !activity.some((a) => product.activities.includes(a))) return [];
    const colourway = product.colourways.find(
      (c) => (!colour.length || colour.includes(c.colour)) && (!size.length || size.some((s) => !c.soldOut.includes(s))),
    );
    return colourway ? [{ product, colourway }] : [];
  });
  if (sort === "price-asc") return matches.toSorted((a, b) => a.product.price - b.product.price);
  if (sort === "price-desc") return matches.toSorted((a, b) => b.product.price - a.product.price);
  return matches;
}

export function pieces(count: number): string {
  return `${count} ${count === 1 ? "piece" : "pieces"}`;
}
