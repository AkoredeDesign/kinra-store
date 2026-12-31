import type { Metadata } from "next";
import { CollectionPage } from "@/components/shop/collection-page";
import { products } from "@/data/products";
import { pageMetadata } from "@/lib/metadata";
import { CONCEPT_NOTICE } from "@/lib/site";

const LINE = "Leggings, tops, sets and layers in four colours.";

export const metadata: Metadata = pageMetadata({ title: "Shop all", description: `${LINE} ${CONCEPT_NOTICE}`, path: "/collections" });

export default function CollectionsPage({ searchParams }: PageProps<"/collections">) {
  return (
    <CollectionPage
      name="Shop all"
      line={LINE}
      cover="collections/layers"
      path="/collections"
      products={products}
      searchParams={searchParams}
    />
  );
}
