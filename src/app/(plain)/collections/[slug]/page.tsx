import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CollectionPage } from "@/components/shop/collection-page";
import { collections } from "@/data/collections";
import { products } from "@/data/products";

type Props = PageProps<"/collections/[slug]">;

export function generateStaticParams() {
  return collections.map(({ slug }) => ({ slug }));
}

async function findCollection(params: Props["params"]) {
  const { slug } = await params;
  // Unknown addresses are stopped earlier, by src/proxy.ts.
  return collections.find((c) => c.slug === slug) ?? notFound();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { name, slug } = await findCollection(params);
  return { title: name, alternates: { canonical: `/collections/${slug}` } };
}

export default async function CollectionSlugPage({ params, searchParams }: Props) {
  const { slug, name, line } = await findCollection(params);
  return (
    <CollectionPage
      name={name}
      line={line}
      cover={`collections/${slug}`}
      path={`/collections/${slug}`}
      products={products.filter((p) => p.collection === slug)}
      searchParams={searchParams}
    />
  );
}
