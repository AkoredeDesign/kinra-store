import type { Metadata } from "next";
import type { ContentPageCopy } from "@/data/content";
import { findImage } from "./images";
import { pageMetadata } from "./metadata";

export function contentMetadata({ path, tab, description, image: { key, alt } }: ContentPageCopy): Metadata {
  const image = findImage(key);
  return pageMetadata({
    title: tab,
    description,
    path,
    image: image && { url: `/${key}-${image.width}.webp`, width: image.width, height: image.height, alt },
  });
}
