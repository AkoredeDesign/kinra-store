import manifest from "@/generated/images.json";

export interface ImageSizes {
  /** Size of the largest file. */
  width: number;
  height: number;
  widths: number[];
}

export interface PreparedImage extends ImageSizes {
  /** Average colour, shown while the image loads. */
  color: string;
  /** The whole 2:3 photo, in files named <key>-full-<width>. Product photos only. */
  full?: ImageSizes;
}

/** Written by npm run images:prepare. Server components only: the list is long. */
const images: Record<string, PreparedImage | undefined> = manifest;

/** undefined while the photo does not exist yet. */
export function findImage(key: string): PreparedImage | undefined {
  return images[key];
}

export function srcSet(name: string, { widths }: ImageSizes, format: "avif" | "webp"): string {
  return widths.map((width) => `/${name}-${width}.${format} ${width}w`).join(", ");
}
