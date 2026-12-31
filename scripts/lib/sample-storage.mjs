// The arguments of page.addInitScript that fill the bag and the favourites with the samples.
import { BAG_STORAGE_KEY } from "../../src/lib/bag.ts";
import { FAVOURITES_STORAGE_KEY } from "../../src/lib/favourites.ts";
import { sampleBag, sampleFavourites } from "../shots.config.mjs";

export const sampleStorage = [
  (entries) => {
    for (const [key, value] of entries) localStorage.setItem(key, JSON.stringify(value));
  },
  [
    [BAG_STORAGE_KEY, sampleBag],
    [FAVOURITES_STORAGE_KEY, sampleFavourites],
  ],
];
