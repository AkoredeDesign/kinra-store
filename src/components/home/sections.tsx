import Link from "next/link";
import { Reveal } from "@/components/motion/reveal";
import { SplitHeading } from "@/components/motion/split-heading";
import { CoverImage, ProductImage } from "@/components/product/picture";
import { ProductRow } from "@/components/product/product-row";
import { ReviewText } from "@/components/product/reviews";
import { Swatch } from "@/components/product/swatch";
import { ButtonLink } from "@/components/ui/button";
import { ArrowIcon } from "@/components/ui/icons";
import { collections } from "@/data/collections";
import { products } from "@/data/products";
import { reviews, REVIEWS_LABEL } from "@/data/reviews";
import type { Activity, Colour, Product } from "@/data/types";
import { filterLabels, findProducts, parseFilters, pieces } from "@/lib/filters";
import { DetailStory } from "./detail-story";
import { PhotoTile, tilePhoto } from "./photo-tile";
import styles from "./sections.module.css";

const ACTIVITIES: Activity[] = ["run", "studio", "train"];
const FEATURED = ["mira", "linea", "ione", "noor"];
const REVIEWED = ["mira", "calla", "noor"];

const DETAILS = [
  { image: "details/waistband", name: "Waistband", text: "smooth and wide, it sits flat." },
  { image: "details/seam", name: "Seams", text: "clean and flat." },
  { image: "details/rib-knit", name: "Rib knit", text: "a fine vertical rib." },
];

function find(slug: string): Product {
  const product = products.find((p) => p.slug === slug);
  if (!product) throw new Error(`No product ${slug}`);
  return product;
}

export function Collections() {
  return (
    <section className={styles.section} aria-labelledby="collections-title">
      <SplitHeading id="collections-title" text="Shop by collection" className="display-2" />
      <ul className={styles.collections} aria-label="Collections">
        {collections.map(({ slug, name }, i) => (
          <li key={slug}>
            <Reveal index={i}>
              <PhotoTile
                href={`/collections/${slug}`}
                photo={<CoverImage image={`collections/${slug}`} alt="" sizes="(min-width: 1456px) 668px, (min-width: 768px) 46vw, 92vw" className={tilePhoto} />}
              >
                <span className="display-3">{name}</span>
                <span className={styles.row}>
                  <span>{pieces(products.filter((p) => p.collection === slug).length)}</span>
                  <span className={styles.shop}>
                    Shop <ArrowIcon />
                  </span>
                </span>
              </PhotoTile>
            </Reveal>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function Activities() {
  return (
    <section className={styles.section} aria-labelledby="activities-title">
      <SplitHeading id="activities-title" text="Shop by activity" className="display-2" />
      <ul className={styles.activities} aria-label="Activities">
        {ACTIVITIES.map((activity, i) => (
          <li key={activity}>
            <Reveal index={i}>
              <PhotoTile
                href={`/collections?activity=${activity}`}
                photo={<ProductImage image={`activities/${activity}`} alt="" sizes="(min-width: 1456px) 437px, (min-width: 768px) 30vw, 92vw" className={tilePhoto} />}
              >
                <span className={styles.pill}>{pieces(findProducts(products, parseFilters({ activity })).length)}</span>
                <span className="display-3">{filterLabels.activity[activity]}</span>
              </PhotoTile>
            </Reveal>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function Featured() {
  return (
    <section className={styles.section} aria-labelledby="featured-title">
      <div className={styles.heading}>
        <SplitHeading id="featured-title" text="Start here" className="display-2" />
        <ButtonLink href="/collections" variant="outline">
          Shop all
        </ButtonLink>
      </div>
      <ProductRow label="Start here" products={FEATURED.map(find)} />
    </section>
  );
}

export function Details() {
  return (
    <DetailStory
      title="Details, up close."
      details={DETAILS.map(({ image, name, text }) => ({
        name,
        text,
        photo: <CoverImage image={image} alt="" sizes="(min-width: 1024px) 58vw, 92vw" />,
      }))}
    />
  );
}

export function Colours() {
  return (
    <section className={styles.section} aria-labelledby="colours-title">
      <SplitHeading id="colours-title" text="Four quiet colours." className="display-2" />
      <ul className={styles.colours} aria-label="Colours">
        {(Object.keys(filterLabels.colour) as Colour[]).map((colour) => (
          <li key={colour}>
            <Link href={`/collections?colour=${colour}`} className={styles.colour}>
              <Swatch colour={colour} large />
              {filterLabels.colour[colour]}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function SampleReviews() {
  return (
    <section className={styles.section} aria-labelledby="home-reviews-title">
      <div>
        <SplitHeading id="home-reviews-title" text="What customers say" className="display-2" />
        <p className={styles.muted}>{REVIEWS_LABEL}</p>
      </div>
      <ul className={styles.reviews} aria-label="Sample reviews">
        {REVIEWED.map((slug, i) => {
          const list = reviews[slug] ?? [];
          const review = list.find(({ rating }) => rating === 5) ?? list[0];
          return (
            review && (
              <li key={slug}>
                <Reveal index={i} className={styles.review}>
                  <ReviewText review={review} />
                  <Link href={`/products/${slug}`} className={styles.product}>
                    {find(slug).name}
                  </Link>
                </Reveal>
              </li>
            )
          );
        })}
      </ul>
    </section>
  );
}

export function Closing() {
  return (
    <section className={styles.closing} aria-labelledby="closing-title">
      <SplitHeading id="closing-title" text="Move beautifully." className="display-2" />
      <ButtonLink href="/collections">Shop all</ButtonLink>
    </section>
  );
}
