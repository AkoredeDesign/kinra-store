import { ContentPage } from "@/components/content/ContentPage";
import styles from "@/components/content/ContentPage.module.css";
import { LinkedText } from "@/components/content/linked-text";
import { Reveal } from "@/components/motion/reveal";
import { Accordion } from "@/components/ui/accordion";
import { faq, faqGroups, helpPages } from "@/data/content";
import { contentMetadata } from "@/lib/content-metadata";

export const metadata = contentMetadata(faq);

export default function FaqPage() {
  return (
    <ContentPage page={faq} related={helpPages}>
      {faqGroups.map(({ title, items }) => (
        <Reveal key={title} className={styles.group}>
          <h2 className="title-1">{title}</h2>
          <Accordion
            items={items.map(({ question, answer, link }) => ({
              title: question,
              content: (
                <p>
                  <LinkedText answer={answer} link={link} />
                </p>
              ),
            }))}
          />
        </Reveal>
      ))}
    </ContentPage>
  );
}
