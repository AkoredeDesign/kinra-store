import type { Metadata } from "next";
import { SITE_NAME } from "./site";

interface PageMeta {
  title: string;
  description: string;
  path: string;
  image: { url: string; width: number; height: number; alt: string } | undefined;
}

/**
 * Metadata for a page with its own share card. A page's openGraph replaces the
 * parent's as a whole, so everything is given here. Noindex stays in the root layout.
 */
export function pageMetadata({ title, description, path, image }: PageMeta): Metadata {
  const images = image ? [image] : [];
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { type: "website", siteName: SITE_NAME, title, description, url: path, images },
    twitter: { card: images.length ? "summary_large_image" : "summary", title, description, images },
  };
}
