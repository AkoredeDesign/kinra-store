import { NextResponse, type NextRequest } from "next/server";
import { collections } from "@/data/collections";
import { products } from "@/data/products";

const known: Record<string, Set<string>> = {
  collections: new Set(collections.map((c) => c.slug)),
  products: new Set(products.map((p) => p.slug)),
};

/**
 * A real 404 for an unknown collection or product. With Cache Components the
 * page itself cannot give one: its prerendered shell has already answered 200
 * by the time notFound() runs. The photos live under the same addresses, so
 * anything with a file extension is left alone.
 */
export function proxy(request: NextRequest) {
  const [, section = "", slug = ""] = request.nextUrl.pathname.split("/");
  if (slug.includes(".") || known[section]?.has(slug)) return NextResponse.next();
  // No route has this address, so Next answers with its 404 page.
  return NextResponse.rewrite(new URL("/no-such-page", request.url));
}

export const config = { matcher: ["/collections/:slug", "/products/:slug"] };
