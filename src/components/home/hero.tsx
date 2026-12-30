import Link from "next/link";
import { preload } from "react-dom";
import { EarlyEntrance } from "@/components/motion/early-entrance";
import { Parallax } from "@/components/motion/parallax";
import { Reveal } from "@/components/motion/reveal";
import { Button } from "@/components/ui/Button";
import { filterLabels } from "@/lib/filters";
import { findImage, srcSet, type PreparedImage } from "@/lib/images";
import { HeroHeading } from "./hero-heading";
import styles from "./hero.module.css";

/* The desktop photo needs a panel wider than it is tall: in an upright one it
   shows only the model, with no room for the text. So upright tablets get the
   phone photo. The same condition is in hero.module.css. */
const WIDE = "(min-width: 768px) and (min-aspect-ratio: 1/1)";
const TALL = "(max-width: 767.98px), (max-aspect-ratio: 999/1000)";
/* The photo covers the panel, so in a panel of another shape it is drawn wider than the panel. */
const WIDE_SIZES = "(min-aspect-ratio: 3/2) 100vw, 150vh";
const TALL_SIZES = "(max-aspect-ratio: 2/3) 67vh, 100vw";

function heroImage(name: "hero/desktop" | "hero/mobile"): PreparedImage {
  const image = findImage(name);
  if (!image) throw new Error(`${name} is missing: run npm run images:prepare`);
  return image;
}

export function Hero() {
  const desktop = heroImage("hero/desktop");
  const mobile = heroImage("hero/mobile");
  const wide = { srcSet: srcSet("hero/desktop", desktop, "webp"), sizes: WIDE_SIZES };
  const tall = { srcSet: srcSet("hero/mobile", mobile, "webp"), sizes: TALL_SIZES };
  for (const [source, media, href] of [
    [wide, WIDE, "/hero/desktop-1280.webp"],
    [tall, TALL, "/hero/mobile-828.webp"],
  ] as const) {
    preload(href, { as: "image", type: "image/webp", fetchPriority: "high", imageSrcSet: source.srcSet, imageSizes: source.sizes, media });
  }

  return (
    <section className={styles.hero}>
      <div className={styles.panel} data-hero-panel>
        <div className={styles.media}>
          <Parallax atTop className={styles.drift}>
            <picture>
              <source media={WIDE} type="image/webp" {...wide} width={desktop.width} height={desktop.height} />
              <img
                className={styles.image}
                {...tall}
                src="/hero/mobile-828.webp"
                width={mobile.width}
                height={mobile.height}
                alt="A woman in a black sports bra and black high-waist leggings, in a bright cream room"
                fetchPriority="high"
                decoding="async"
                style={{ backgroundColor: desktop.color }}
              />
            </picture>
          </Parallax>
        </div>
        <div className={styles.text}>
          <HeroHeading text="Move beautifully." className={`display-1 ${styles.headline}`} />
          <Reveal as="p" index={2} className={styles.line}>
            Activewear in four quiet colours.
          </Reveal>
          <Reveal index={3} className={styles.buttons}>
            <Button href="/collections" variant="solid">
              Shop all
            </Button>
            <Button href="/collections/sets">Shop sets</Button>
          </Reveal>
          <Reveal as="ul" index={4} className={styles.chips} aria-label="Shop by activity">
            {Object.entries(filterLabels.activity).map(([activity, label]) => (
              <li key={activity}>
                <Link href={`/collections?activity=${activity}`} className={styles.chip}>
                  {label}
                </Link>
              </li>
            ))}
          </Reveal>
          <EarlyEntrance />
        </div>
      </div>
    </section>
  );
}
