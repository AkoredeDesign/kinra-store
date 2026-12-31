import type { Metadata } from "next";
import { SITE_NAME } from "./site";

interface ShareImage {
  url: string;
  width: number;
  height: number;
  alt: string;
}

interface PageMeta {
  title: string;
  description: string;
  /** None for the 404 page, which has no address of its own. */
  path?: string;
  /** The default card where the page has no photo of its own. */
  image?: ShareImage;
}

/** Made by npm run brand:card. */
const DEFAULT_CARD: ShareImage = {
  url: "/og/default.jpg",
  width: 1200,
  height: 630,
  alt: "Kinra. Move beautifully. A woman in a black sports bra and leggings, in a bright cream room",
};

/** Search results cut descriptions at about this length. */
const MAX_DESCRIPTION = 160;

/** As many whole sentences as fit. */
function shorten(text: string): string {
  let short = "";
  for (const sentence of text.match(/[^.]+\.\s*/g) ?? [text]) {
    if (short && (short + sentence).trimEnd().length > MAX_DESCRIPTION) break;
    short += sentence;
  }
  return short.trimEnd();
}

/**
 * The metadata of every page. A page's openGraph replaces the parent's as a
 * whole, so everything is given here. Noindex stays in the root layout.
 */
export function pageMetadata({ title, description: text, path, image = DEFAULT_CARD }: PageMeta): Metadata {
  const description = shorten(text);
  const images = [image];
  return {
    title,
    description,
    ...(path && { alternates: { canonical: path } }),
    openGraph: { type: "website", siteName: SITE_NAME, title, description, url: path, images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}
