import { ContentPage, ContentSection, LastUpdated } from "@/components/content/ContentPage";
import { legalPages, privacy, privacySections } from "@/data/content";
import { contentMetadata } from "@/lib/content-metadata";

export const metadata = contentMetadata(privacy);

export default function PrivacyPage() {
  return (
    <ContentPage page={privacy} related={legalPages}>
      {privacySections.map((section) => (
        <ContentSection key={section.title} section={section} />
      ))}
      <LastUpdated />
    </ContentPage>
  );
}
