import type { MetadataRoute } from "next";

/**
 * Crawling is allowed on purpose: a crawler that obeys Disallow never fetches
 * a page, so it never sees the noindex. The noindex itself is in the root
 * metadata (layout.tsx) and the X-Robots-Tag header (next.config.ts).
 */
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/" } };
}
