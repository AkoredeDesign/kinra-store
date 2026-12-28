export type CollectionSlug = "leggings" | "tops-and-bras" | "sets" | "layers";
export type Activity = "run" | "studio" | "train" | "rest";
export type Colour = "black" | "ivory" | "champagne" | "graphite";
export type Size = "xs" | "s" | "m" | "l" | "xl";
export type View = "front" | "back" | "side" | "detail";

export interface Collection {
  slug: CollectionSlug;
  name: string;
  line: string;
  activities: Activity[];
}

export interface Colourway {
  colour: Colour;
  /** Sample availability, so that disabled sizes can be shown. */
  soldOut: Size[];
}

export interface Product {
  slug: string;
  name: string;
  collection: CollectionSlug;
  /** US dollars. */
  price: number;
  /** The primary colourway comes first. */
  colourways: [Colourway, Colourway];
  activities: Activity[];
  description: string;
  fabric: string;
  fit: string;
  care: string;
}

export interface Review {
  author: string;
  rating: 1 | 2 | 3 | 4 | 5;
  title: string;
  body: string;
  size: Size;
  fit: "true to size" | "runs small" | "runs large";
}
