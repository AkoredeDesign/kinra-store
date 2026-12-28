import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductPage } from "@/components/product/product-page";
import { productImageKey, products } from "@/data/products";
import { filterLabels } from "@/lib/filters";
import { findImage } from "@/lib/images";
import { pageMetadata } from "@/lib/metadata";

type Props = PageProps<"/products/[slug]">;

export function generateStaticParams() {
  return products.map(({ slug }) => ({ slug }));
}

async function findProduct(params: Props["params"]) {
  const { slug } = await params;
  // Unknown addresses are stopped earlier, by src/proxy.ts.
  return products.find((p) => p.slug === slug) ?? notFound();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, name, description, colourways } = await findProduct(params);
  const { colour } = colourways[0];
  const key = productImageKey(slug, colour, "front");
  const image = findImage(key);
  return pageMetadata({
    title: name,
    description,
    path: `/products/${slug}`,
    image: image && {
      url: `/${key}-${image.width}.webp`,
      width: image.width,
      height: image.height,
      alt: `${name} in ${filterLabels.colour[colour]}`,
    },
  });
}

export default async function ProductSlugPage({ params, searchParams }: Props) {
  return <ProductPage product={await findProduct(params)} searchParams={searchParams} />;
}
