import manifest from "@/generated/images.json";

export interface PreparedImage {
  /** Size of the largest file. */
  width: number;
  height: number;
  widths: number[];
  /** Average colour, shown while the image loads. */
  color: string;
}

/** Written by npm run images:prepare. Server components only: the list is long. */
const images: Record<string, PreparedImage | undefined> = manifest;

/** undefined while the photo does not exist yet. */
export function findImage(key: string): PreparedImage | undefined {
  return images[key];
}

export function srcSet(key: string, { widths }: PreparedImage, format: "avif" | "webp"): string {
  return widths.map((width) => `/${key}-${width}.${format} ${width}w`).join(", ");
}
