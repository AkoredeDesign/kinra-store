import type { Metadata } from "next";
import { CollectionPage } from "@/components/shop/collection-page";
import { products } from "@/data/products";

export const metadata: Metadata = { title: "Shop all", alternates: { canonical: "/collections" } };

export default function CollectionsPage({ searchParams }: PageProps<"/collections">) {
  return (
    <CollectionPage
      name="Shop all"
      line="Leggings, tops, sets and layers in four colours."
      cover="collections/layers"
      path="/collections"
      products={products}
      searchParams={searchParams}
    />
  );
}
