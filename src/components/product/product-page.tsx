import { Suspense } from "react";
import { Reveal } from "@/components/motion/reveal";
import { SplitHeading } from "@/components/motion/split-heading";
import { sizes } from "@/data/products";
import { reviews } from "@/data/reviews";
import type { Colourway, Product } from "@/data/types";
import type { SearchParams } from "@/lib/filters";
import { BuyBox } from "./buy-box";
import { Gallery, GalleryFallback } from "./gallery";
import { ProductDetails } from "./product-details";
import styles from "./product-page.module.css";
import { Related } from "./related";
import { Reviews } from "./reviews";

/** ?colour=, or the primary colourway when it is missing or unknown. */
function readColourway({ colourways }: Product, { colour }: SearchParams): Colourway {
  const asked = [colour].flat()[0]?.toLowerCase();
  return colourways.find((c) => c.colour === asked) ?? colourways[0];
}

/** Only the photos and the buy box depend on the address, so only they wait for the request. */
export function ProductPage({ product, searchParams }: { product: Product; searchParams: Promise<SearchParams> }) {
  const { slug, name, price, description, colourways } = product;
  const buyBox = (colourway: Colourway) => (
    <BuyBox slug={slug} name={name} price={price} colourways={colourways} colour={colourway.colour} sizes={sizes} />
  );
  return (
    <div className={styles.page}>
      <div className={styles.top}>
        {/* The phone's Add to bag bar watches this box: see buy-box.tsx. */}
        <div className={styles.gallery} data-gallery>
          <Suspense fallback={<GalleryFallback />}>
            {searchParams.then((params) => (
              <Gallery product={product} colourway={readColourway(product, params)} />
            ))}
          </Suspense>
        </div>
        <div className={styles.info}>
          <div className={styles.intro}>
            <SplitHeading as="h1" text={name} className="display-3" />
            <Reveal as="p" index={1} className="title-2">
              ${price}
            </Reveal>
            <Reveal as="p" index={2}>
              {description}
            </Reveal>
          </div>
          {/* The same buy box, unseen, takes exactly the same room. */}
          <Suspense
            fallback={
              <div className={styles.unseen} aria-hidden="true">
                {buyBox(colourways[0])}
              </div>
            }
          >
            {searchParams.then((params) => buyBox(readColourway(product, params)))}
          </Suspense>
          <ProductDetails product={product} />
        </div>
      </div>
      <Reveal>
        <Reviews reviews={reviews[slug] ?? []} />
      </Reveal>
      <Related product={product} />
    </div>
  );
}
