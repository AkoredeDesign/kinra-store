import type { Colour } from "@/data/types";

/** The primary colourway has the plain address, the other one ?colour=. */
export function productHref(slug: string, colour: Colour, primary: boolean): string {
  return primary ? `/products/${slug}` : `/products/${slug}?colour=${colour}`;
}
