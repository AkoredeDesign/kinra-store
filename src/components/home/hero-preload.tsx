"use client";

import { preload } from "react-dom";

interface HeroPreloadProps {
  href: string;
  media: string;
  srcSet: string;
  sizes: string;
}

/**
 * Asks for the hero photo early. A client component on purpose: from a server
 * component React also sends the hint along when a link to the home page is
 * prefetched, so every other page loaded the photo without showing it.
 */
export function HeroPreload({ href, media, srcSet, sizes }: HeroPreloadProps) {
  preload(href, { as: "image", type: "image/webp", fetchPriority: "high", imageSrcSet: srcSet, imageSizes: sizes, media });
  return null;
}
