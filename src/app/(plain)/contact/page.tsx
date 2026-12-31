import { ContactForm } from "@/components/content/contact-form";
import { ContentPage, ContentSection, VisitEcomElevate } from "@/components/content/ContentPage";
import { Reveal } from "@/components/motion/reveal";
import { contact, contactForm, contactSection, helpPages } from "@/data/content";
import { contentMetadata } from "@/lib/content-metadata";

export const metadata = contentMetadata(contact);

export default function ContactPage() {
  return (
    <ContentPage page={contact} related={helpPages}>
      <Reveal index={2}>
        <ContactForm copy={contactForm} />
      </Reveal>
      <ContentSection section={contactSection}>
        <VisitEcomElevate />
      </ContentSection>
    </ContentPage>
  );
}
