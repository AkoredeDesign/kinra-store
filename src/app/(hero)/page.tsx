import type { Metadata } from "next";
import { Band } from "@/components/home/band";
import { Hero } from "@/components/home/hero";
import { Activities, Closing, Collections, Colours, Details, SampleReviews } from "@/components/home/sections";
import { TheEdit } from "@/components/home/the-edit";
import styles from "@/components/home/sections.module.css";
import { filterLabels } from "@/lib/filters";
import { pageMetadata } from "@/lib/metadata";
import { CONCEPT_NOTICE, SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  ...pageMetadata({
    title: SITE_NAME,
    description: `Women's activewear in four quiet colours. ${CONCEPT_NOTICE}`,
    path: "/",
    image: { url: "/hero/desktop-1280.webp", width: 1280, height: 853, alt: "A woman in a black sports bra and leggings, in a bright cream room" },
  }),
  // Without the "| Kinra" of the other pages.
  title: { absolute: SITE_NAME },
};

export default function HomePage() {
  return (
    <div className={styles.page}>
      <div>
        <Hero />
        <Band words={Object.values(filterLabels.activity)} />
        <TheEdit />
      </div>
      <Collections />
      <Activities />
      <Details />
      <Colours />
      <SampleReviews />
      <Closing />
    </div>
  );
}
