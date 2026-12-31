import type { ReactNode } from "react";
import { products } from "@/data/products";
import { ProductCard } from "./product-card";

export interface NamedCard {
  slug: string;
  card: ReactNode;
}

/**
 * Every piece as a finished card, for the client components that choose which
 * to show (the bag and the favourites are known only in the browser). Cards
 * that are not chosen are never in the page, so their photos are not loaded.
 */
export function productCards(sizes?: string): NamedCard[] {
  return products.map((product) => ({
    slug: product.slug,
    card: <ProductCard product={product} colourway={product.colourways[0]} sizes={sizes} />,
  }));
}
