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
  }),
  // Without the "| Kinra" of the other pages.
  title: { absolute: SITE_NAME },
};

export default function HomePage() {
  return (
    <div className={styles.page}>
      <Hero />
      <TheEdit />
      <Collections />
      <Band words={Object.values(filterLabels.activity)} />
      <Activities />
      <Details />
      <Colours />
      <SampleReviews />
      <Closing />
    </div>
  );
}
