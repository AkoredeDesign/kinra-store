import { ContentPage, ContentSection, Note } from "@/components/content/ContentPage";
import { care, careNote, careSections, helpPages } from "@/data/content";
import { contentMetadata } from "@/lib/content-metadata";

export const metadata = contentMetadata(care);

export default function CarePage() {
  return (
    <ContentPage page={care} related={helpPages}>
      {careSections.map((section) => (
        <ContentSection key={section.title} section={section} />
      ))}
      <Note>{careNote}</Note>
    </ContentPage>
  );
}
