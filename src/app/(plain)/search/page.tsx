import type { Metadata } from "next";
import { SearchPage } from "@/components/search/search-page";

export const metadata: Metadata = { title: "Search", alternates: { canonical: "/search" } };

export default function SearchRoute({ searchParams }: PageProps<"/search">) {
  return <SearchPage searchParams={searchParams} />;
}
