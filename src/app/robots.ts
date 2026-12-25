import type { MetadataRoute } from "next";

/** Concept store: crawling is disallowed, on top of the noindex meta and header. */
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", disallow: "/" } };
}
