import Link from "next/link";
import { FavouriteButton } from "@/components/favourites/favourite-button";
import { SplitHeading } from "@/components/motion/split-heading";
import { ProductImage } from "@/components/product/picture";
import { QuickAdd } from "@/components/product/quick-add";
import { Button } from "@/components/ui/Button";
import { productImageKey, products } from "@/data/products";
import type { Product } from "@/data/types";
import { productHref } from "@/lib/product-href";
import { EditCarousel } from "./edit-carousel";
import sections from "./sections.module.css";
import styles from "./the-edit.module.css";

const EDIT = ["mira", "linea", "ione", "noor", "thalia", "vesna"];

function find(slug: string): Product {
  const product = products.find((p) => p.slug === slug);
  if (!product) throw new Error(`No product ${slug}`);
  return product;
}

/** The link covers the card; the heart and the bag button lie over it as siblings, never inside it. */
function EditCard({ product: { slug, name, price, colourways } }: { product: Product }) {
  const { colour, soldOut } = colourways[0];
  return (
    <div className={styles.card}>
      <Link href={productHref(slug, colour, true)} className={styles.link}>
        <span className={styles.frame} data-reveal-image>
          <ProductImage
            image={productImageKey(slug, colour, "front")}
            alt=""
            sizes="(min-width: 1200px) 400px, (min-width: 1024px) 37vw, (min-width: 600px) 50vw, 78vw"
            className={styles.photo}
          />
        </span>
        <span className={styles.panel}>
          <span className={styles.name}>{name}</span>
          <span>${price}</span>
        </span>
      </Link>
      <FavouriteButton slug={slug} name={name} look="photo" />
      <QuickAdd slug={slug} name={name} colour={colour} soldOut={soldOut} />
    </div>
  );
}

export function TheEdit() {
  return (
    <section className={sections.section} aria-labelledby="edit-title">
      <div className={styles.heading}>
        <SplitHeading id="edit-title" text="The Edit" className="display-2" />
        <Button href="/collections">Shop all</Button>
      </div>
      <EditCarousel line="A short selection from each collection." label="The Edit">
        {EDIT.map((slug) => (
          <EditCard key={slug} product={find(slug)} />
        ))}
      </EditCarousel>
    </section>
  );
}
