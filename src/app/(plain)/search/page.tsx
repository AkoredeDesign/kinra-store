import type { Metadata } from "next";
import { SearchPage } from "@/components/search/search-page";
import { pageMetadata } from "@/lib/metadata";
import { CONCEPT_NOTICE } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Search",
  description: `Search the pieces by name, collection, colour or activity. ${CONCEPT_NOTICE}`,
  path: "/search",
});

export default function SearchRoute({ searchParams }: PageProps<"/search">) {
  return <SearchPage searchParams={searchParams} />;
}
