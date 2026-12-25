/**
 * The ONE source of the site's public address: metadataBase, canonical and
 * og URLs, and verify:prod. Override with SITE_URL at build time. No imports
 * here, so plain Node scripts can load it.
 */
const DEFAULT_SITE_URL = "https://kinra.ecomelevatehq.com";

/** No trailing slash. */
export const SITE_URL = (process.env.SITE_URL || DEFAULT_SITE_URL).replace(/\/+$/, "");
