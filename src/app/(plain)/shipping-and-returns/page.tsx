import { ContentPage, ContentSection, Note } from "@/components/content/ContentPage";
import { contact, faq, shipping, shippingNote, shippingSections } from "@/data/content";
import { contentMetadata } from "@/lib/content-metadata";

export const metadata = contentMetadata(shipping);

export default function ShippingPage() {
  return (
    <ContentPage page={shipping} related={[contact, faq]}>
      <Note>{shippingNote}</Note>
      {shippingSections.map((section) => (
        <ContentSection key={section.title} section={section} />
      ))}
    </ContentPage>
  );
}
