import { findImage, srcSet } from "@/lib/images";
import styles from "./picture.module.css";

interface PictureProps {
  /** Key in src/generated/images.json. */
  image: string;
  /** Empty when the text beside it already names it. */
  alt: string;
  sizes: string;
  /** Only for the image that is on screen first. */
  priority?: boolean;
  className?: string;
}

/* WebP only: at these sizes AVIF saves 1 to 2 KB a photo and takes about twice as
   long to decode, which holds up scrolling on older laptops (npm run measure:scroll). */
function Picture({ image, alt, sizes, priority, className = "", ratio, full }: PictureProps & { ratio: string; full?: boolean }) {
  const entry = findImage(image);
  const found = full ? entry?.full : entry;
  const name = full ? `${image}-full` : image;
  const classes = `${styles.image} ${ratio} ${className}`;
  if (!entry || !found) {
    return <span className={`${classes} ${styles.placeholder}`} data-placeholder={image} {...(alt ? { role: "img", "aria-label": alt } : {})} />;
  }
  return (
    <picture className={styles.picture}>
      <source type="image/webp" srcSet={srcSet(name, found, "webp")} sizes={sizes} />
      <img
        className={classes}
        width={found.width}
        height={found.height}
        alt={alt}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : undefined}
        decoding="async"
        style={{ backgroundColor: entry.color }}
        src={`/${name}-${found.widths[0]}.webp`}
      />
    </picture>
  );
}

/** A product or activity photo, or a plain panel of the same shape until it exists: the 4:5 crop, or the "full" 2:3 product photo. */
export function ProductImage({ variant = "card", ...props }: PictureProps & { variant?: "card" | "full" }) {
  const full = variant === "full";
  return <Picture {...props} full={full} ratio={full ? styles.full! : styles.product!} />;
}

/** A 3:2 collection cover or detail photo, or a plain panel of the same shape until it exists. */
export function CoverImage(props: PictureProps) {
  return <Picture {...props} ratio={styles.cover!} />;
}
