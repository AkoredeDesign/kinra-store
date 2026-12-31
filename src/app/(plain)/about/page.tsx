import styles from "@/components/content/about.module.css";
import { ContentPage, ContentSection, VisitEcomElevate } from "@/components/content/ContentPage";
import { Reveal } from "@/components/motion/reveal";
import { CoverImage, ProductImage } from "@/components/product/picture";
import { Swatch } from "@/components/product/swatch";
import { Button } from "@/components/ui/Button";
import { about, aboutPhotos, aboutSections } from "@/data/content";
import type { Colour } from "@/data/types";
import { contentMetadata } from "@/lib/content-metadata";
import { filterLabels } from "@/lib/filters";

export const metadata = contentMetadata(about);

const PHOTO_SIZES = "(min-width: 1456px) 620px, (min-width: 1024px) 42vw, 92vw";

export default function AboutPage() {
  const { studio, detail } = aboutPhotos;
  return (
    <ContentPage page={about} wide>
      {/* On the first screen, and its largest photo: no entrance. */}
      <div className={styles.photo}>
        <ProductImage image={studio.key} alt={studio.alt} sizes={PHOTO_SIZES} priority />
      </div>
      <div className={styles.text}>
        {aboutSections.map((section, i) => (
          <ContentSection key={section.title} section={section}>
            {i === 0 && (
              <ul className={styles.colours} aria-label="Colours">
                {(Object.keys(filterLabels.colour) as Colour[]).map((colour) => (
                  <li key={colour}>
                    <Swatch colour={colour} large />
                    {filterLabels.colour[colour]}
                  </li>
                ))}
              </ul>
            )}
          </ContentSection>
        ))}
        <div className={styles.buttons}>
          <Button href="/collections" variant="solid">
            Shop all
          </Button>
          <VisitEcomElevate />
        </div>
      </div>
      <Reveal className={styles.photo}>
        <CoverImage image={detail.key} alt={detail.alt} sizes={PHOTO_SIZES} />
      </Reveal>
    </ContentPage>
  );
}
