// Names, prices and colourways: docs/kinra-brief.md. Copy says only what the
// photos show, and the fabric line only how it feels (checked by tests/e2e/data.spec.ts).
// Also imported by scripts/prepare-images.mjs, so only type imports here.
import type { Colour, Product, Size, View } from "./types";

export const sizes: Size[] = ["xs", "s", "m", "l", "xl"];

export const products: Product[] = [
  {
    slug: "mira",
    name: "Mira high-waist full length",
    collection: "leggings",
    price: 98,
    colourways: [
      { colour: "black", soldOut: ["xl"] },
      { colour: "ivory", soldOut: ["xs", "s"] },
    ],
    activities: ["studio", "train"],
    description:
      "A full-length legging with a high, wide waistband that lies flat. The leg is close from hip to ankle, with one long seam down each side. The finish is matte and the lines are plain.",
    fabric: "Smooth and matte, with an easy stretch.",
    fit: "Close fit. High on the waist, and ends at the ankle.",
    care: "Machine wash cold with similar colours. Hang to dry.",
  },
  {
    slug: "sola",
    name: "Sola 7/8",
    collection: "leggings",
    price: 92,
    colourways: [
      { colour: "black", soldOut: ["xs"] },
      { colour: "champagne", soldOut: ["l"] },
    ],
    activities: ["run", "train"],
    description:
      "A 7/8 legging that stops just above the ankle. A stitched seam follows the side of the leg down to a narrow hem. The waistband is high and flat.",
    fabric: "Smooth and matte, with plenty of stretch.",
    fit: "Close fit. High on the waist, and ends above the ankle.",
    care: "Machine wash cold with similar colours. Hang to dry.",
  },
  {
    slug: "vesna",
    name: "Vesna flare",
    collection: "leggings",
    price: 104,
    colourways: [
      { colour: "black", soldOut: ["s"] },
      { colour: "graphite", soldOut: ["xl"] },
    ],
    activities: ["studio", "rest"],
    description:
      "Close through the hip and thigh, then open from the knee into a wide flare. The hem is stitched and falls over the shoe. The waistband is high and plain.",
    fabric: "Smooth and matte, with a soft stretch and some weight at the hem.",
    fit: "Close to the knee, then wide. The full length covers the top of a sneaker.",
    care: "Machine wash cold, inside out. Hang to dry.",
  },
  {
    slug: "linea",
    name: "Linea sports bra",
    collection: "tops-and-bras",
    price: 64,
    colourways: [
      { colour: "black", soldOut: ["m"] },
      { colour: "ivory", soldOut: ["xl"] },
    ],
    activities: ["run", "train"],
    description:
      "A racerback bra with a scooped neckline and a wide, flat band. The straps meet between the shoulder blades and leave the shoulders free. The edges are finished with a narrow trim.",
    fabric: "Smooth and matte, with a firm stretch.",
    fit: "Close fit. The band sits just below the bust.",
    care: "Machine wash cold in a laundry bag. Lay flat to dry.",
  },
  {
    slug: "odessa",
    name: "Odessa crop tank",
    collection: "tops-and-bras",
    price: 58,
    colourways: [
      { colour: "ivory", soldOut: ["xs"] },
      { colour: "black", soldOut: ["l", "xl"] },
    ],
    activities: ["studio", "train"],
    description:
      "A cropped tank with wide straps and a deep scoop at the front and back. It follows the body to a stitched hem above the waist. Worn with a high waistband, it leaves a narrow gap.",
    fabric: "Smooth and soft, with an easy stretch.",
    fit: "Close fit. Cropped above the waist.",
    care: "Machine wash cold with similar colours. Lay flat to dry.",
  },
  {
    slug: "calla",
    name: "Calla long-sleeve",
    collection: "tops-and-bras",
    price: 78,
    colourways: [
      { colour: "champagne", soldOut: ["s"] },
      { colour: "black", soldOut: ["xs"] },
    ],
    activities: ["studio", "rest"],
    description:
      "A fine-ribbed top with a crew neck and long sleeves. The cuffs reach over the hand, with an opening for the thumb. The body is close and ends at the waist.",
    fabric: "Fine rib, soft to the touch, with plenty of stretch.",
    fit: "Close fit. Cropped at the waist, with long sleeves.",
    care: "Machine wash cold with similar colours. Lay flat to dry.",
  },
  {
    slug: "ione",
    name: "Ione bra and legging set",
    collection: "sets",
    price: 148,
    colourways: [
      { colour: "black", soldOut: ["xs"] },
      { colour: "ivory", soldOut: ["m", "l"] },
    ],
    activities: ["studio", "train"],
    description:
      "A scoop-neck bra and a full-length legging in one colour. The bra has a flat band and an open back. The legging sits high, with a curved seam below the waistband.",
    fabric: "Smooth and matte, with an easy stretch in both pieces.",
    fit: "Close fit. Both pieces come in the same size.",
    care: "Machine wash cold, both pieces together. Hang to dry.",
  },
  {
    slug: "thalia",
    name: "Thalia zip crop and short set",
    collection: "sets",
    price: 138,
    colourways: [
      { colour: "champagne", soldOut: ["xl"] },
      { colour: "black", soldOut: ["s"] },
    ],
    activities: ["run", "train"],
    description:
      "A short-sleeved top with a stand collar and a full front zip, and a high-waist short to match. The top ends just above the waistband. The short stops at mid-thigh.",
    fabric: "Smooth and matte, with a firm stretch.",
    fit: "Close fit. Both pieces come in the same size.",
    care: "Close the zip. Machine wash cold, both pieces together. Hang to dry.",
  },
  {
    slug: "elara",
    name: "Elara bra and legging set",
    collection: "sets",
    price: 158,
    colourways: [
      { colour: "graphite", soldOut: ["s"] },
      { colour: "ivory", soldOut: ["xs", "xl"] },
    ],
    activities: ["studio", "train"],
    description:
      "A bra with a squared neckline, wide straps and a deep band, with a full-length legging. The waistband is wide and shaped by one curved seam. Both pieces are plain and matte.",
    fabric: "Smooth and matte, with a soft stretch in both pieces.",
    fit: "Close fit. Both pieces come in the same size.",
    care: "Machine wash cold, both pieces together. Hang to dry.",
  },
  {
    slug: "noor",
    name: "Noor zip jacket",
    collection: "layers",
    price: 168,
    colourways: [
      { colour: "black", soldOut: ["m"] },
      { colour: "champagne", soldOut: ["xs"] },
    ],
    activities: ["run", "train"],
    description:
      "A fitted jacket with a stand collar and a full front zip. Long seams shape the waist, and the hem ends at the hip. The sleeves reach over the hand, with an opening for the thumb.",
    fabric: "Smooth outside, with a dense, soft stretch.",
    fit: "Close fit. Leaves room for a bra or a thin top.",
    care: "Close the zip. Machine wash cold. Hang to dry.",
  },
  {
    slug: "saskia",
    name: "Saskia jogger",
    collection: "layers",
    price: 112,
    colourways: [
      { colour: "graphite", soldOut: ["xs"] },
      { colour: "black", soldOut: ["m"] },
    ],
    activities: ["train", "rest"],
    description:
      "A relaxed jogger with a high, wide waistband. The leg is loose through the thigh and gathers into an elastic cuff at the ankle. One seam runs down the front of each leg.",
    fabric: "Soft and matte, with a sweatshirt weight.",
    fit: "Relaxed fit. High on the waist, gathered at the ankle.",
    care: "Machine wash cold, inside out. Hang to dry.",
  },
  {
    slug: "wren",
    name: "Wren cover-up",
    collection: "layers",
    price: 128,
    colourways: [
      { colour: "ivory", soldOut: ["l"] },
      { colour: "champagne", soldOut: ["s", "m"] },
    ],
    activities: ["studio", "rest"],
    description:
      "An open layer with no buttons and no zip. It hangs straight from the shoulder to the upper thigh, with full sleeves drawn in at a narrow cuff. A flat band follows the front edge.",
    fabric: "Soft and light, with a loose drape.",
    fit: "Relaxed fit. Falls to the upper thigh.",
    care: "Machine wash cold on a gentle cycle. Lay flat to dry.",
  },
];

/** The primary colourway has four photos, the second has two. */
export function viewsOf(product: Product, colour: Colour): View[] {
  return product.colourways[0].colour === colour ? ["front", "back", "side", "detail"] : ["front", "back"];
}

/** Key in src/generated/images.json, and the start of the file names under public/. */
export function productImageKey(slug: string, colour: Colour, view: View): string {
  return `products/${slug}-${colour}-${view}`;
}
