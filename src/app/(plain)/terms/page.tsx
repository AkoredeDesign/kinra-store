import { ContentPage, ContentSection, LastUpdated } from "@/components/content/ContentPage";
import { legalPages, terms, termsSections } from "@/data/content";
import { contentMetadata } from "@/lib/content-metadata";

export const metadata = contentMetadata(terms);

export default function TermsPage() {
  return (
    <ContentPage page={terms} related={legalPages}>
      {termsSections.map((section) => (
        <ContentSection key={section.title} section={section} />
      ))}
      <LastUpdated />
    </ContentPage>
  );
}
