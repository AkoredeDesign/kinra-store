import type { Metadata } from "next";
import type { ContentPageCopy } from "@/data/content";
import { findImage } from "./images";
import { pageMetadata } from "./metadata";

export function contentMetadata({ path, tab, description, image: photo }: ContentPageCopy): Metadata {
  const image = photo && findImage(photo.key);
  return pageMetadata({
    title: tab,
    description,
    path,
    image: photo && image && { url: `/${photo.key}-${image.width}.webp`, width: image.width, height: image.height, alt: photo.alt },
  });
}
