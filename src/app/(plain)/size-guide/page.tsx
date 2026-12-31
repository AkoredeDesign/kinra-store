import { ContentPage, Note } from "@/components/content/ContentPage";
import { Reveal } from "@/components/motion/reveal";
import { SizeTable } from "@/components/product/size-table";
import { helpPages, sizeGuideNote, sizeGuidePage } from "@/data/content";
import { contentMetadata } from "@/lib/content-metadata";

export const metadata = contentMetadata(sizeGuidePage);

export default function SizeGuidePage() {
  return (
    <ContentPage page={sizeGuidePage} related={helpPages}>
      <Reveal index={2}>
        <SizeTable />
      </Reveal>
      <Note>{sizeGuideNote}</Note>
    </ContentPage>
  );
}
