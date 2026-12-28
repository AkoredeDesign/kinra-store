import { productImageKey, products } from "@/data/products";
import type { BagCatalogue } from "./bag";
import { findImage } from "./images";

/** Built on the server and handed to BagProvider, so that no page downloads the product copy or the image list. */
export function buildBagCatalogue(): BagCatalogue {
  return Object.fromEntries(
    products.map(({ slug, name, price, colourways }) => [
      slug,
      {
        name,
        price: price * 100,
        colourways: Object.fromEntries(
          colourways.map(({ colour, soldOut }) => {
            const key = productImageKey(slug, colour, "front");
            const image = findImage(key);
            return [colour, { soldOut, ...(image && { photo: `/${key}-${image.widths[0]}` }) }];
          }),
        ),
      },
    ]),
  );
}
