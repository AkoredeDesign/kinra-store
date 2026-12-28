import { NextResponse, type NextRequest } from "next/server";
import { collections } from "@/data/collections";

/**
 * A real 404 for an unknown collection. With Cache Components the page itself
 * cannot give one: its prerendered shell has already answered 200 by the time
 * notFound() runs. The covers live under /collections too, so anything with a
 * file extension is left alone.
 */
export function proxy(request: NextRequest) {
  const slug = request.nextUrl.pathname.split("/")[2] ?? "";
  if (slug.includes(".") || collections.some((c) => c.slug === slug)) return NextResponse.next();
  // No route has this address, so Next answers with its 404 page.
  return NextResponse.rewrite(new URL("/no-such-collection", request.url));
}

export const config = { matcher: "/collections/:slug" };
