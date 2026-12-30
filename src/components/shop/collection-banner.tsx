import { Reveal } from "@/components/motion/reveal";
import { SplitHeading } from "@/components/motion/split-heading";
import { CoverImage } from "@/components/product/picture";
import { pieces } from "@/lib/filters";
import styles from "./collection-banner.module.css";

/* On phones the 3:2 cover fills the height of the banner, so it is drawn wider than the screen. */
const SIZES = "(min-width: 768px) 96vw, 660px";

export function CollectionBanner({ name, line, cover, count }: { name: string; line: string; cover: string; count: number }) {
  return (
    <div className={styles.banner} data-surface="dark">
      <CoverImage image={cover} alt="" sizes={SIZES} priority className={styles.cover} />
      <div className={styles.text}>
        <SplitHeading as="h1" text={name} className="display-2" />
        <Reveal as="p" index={1}>
          {line}
        </Reveal>
        <Reveal as="p" index={2} className="body-sm">
          {pieces(count)}
        </Reveal>
      </div>
    </div>
  );
}
