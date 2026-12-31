import Link from "next/link";
import { FavouriteButton } from "@/components/favourites/favourite-button";
import { productImageKey, viewsOf } from "@/data/products";
import { filterLabels, type Match } from "@/lib/filters";
import { productHref } from "@/lib/product-href";
import { ProductImage } from "./picture";
import styles from "./product-card.module.css";
import { QuickAdd } from "./quick-add";
import { Swatch } from "./swatch";

/** Three columns from 768px, two below (results.module.css). */
const SIZES = "(min-width: 1456px) 440px, (min-width: 768px) 31vw, 46vw";

/** The link covers the whole card; the heart and quick-add lie over it as siblings, never inside it. */
export function ProductCard({ product, colourway, sizes = SIZES }: Match & { sizes?: string }) {
  const { slug, name, price, colourways } = product;
  const { colour, soldOut } = colourway;
  const second = viewsOf(product, colour).includes("side") ? "side" : "back";
  return (
    <div className={styles.card}>
      <Link href={productHref(slug, colour, colour === colourways[0].colour)} className={styles.link}>
        <span className={styles.frame} data-reveal-image>
          <ProductImage image={productImageKey(slug, colour, "front")} alt="" sizes={sizes} />
          <span className={styles.second}>
            <ProductImage image={productImageKey(slug, colour, second)} alt="" sizes={sizes} />
          </span>
        </span>
        <span className={styles.name}>{name}</span>
        <span className={styles.details}>
          <span>${price}</span>
          <span className={styles.dots}>
            <span className="visually-hidden">Colours: {colourways.map((c) => filterLabels.colour[c.colour]).join(", ")}</span>
            {colourways.map((c) => (
              <Swatch key={c.colour} colour={c.colour} />
            ))}
          </span>
        </span>
      </Link>
      <FavouriteButton slug={slug} name={name} look="photo" />
      <QuickAdd slug={slug} name={name} colour={colour} soldOut={soldOut} />
    </div>
  );
}
