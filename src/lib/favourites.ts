/* The favourites without React: a list of product slugs, in the order they were added. */

export const FAVOURITES_STORAGE_KEY = "kinra-favourites-v1";

/** What was stored, without anything that is malformed, repeated or no longer in the shop. */
export function restoreFavourites(stored: unknown, known: readonly string[]): string[] {
  if (!Array.isArray(stored)) return [];
  return [...new Set(stored)].filter((slug): slug is string => typeof slug === "string" && known.includes(slug));
}

export interface FavouritesState {
  slugs: string[];
  /** False until the stored list has been read: nothing is written before that. */
  loaded: boolean;
}

export const noFavourites: FavouritesState = { slugs: [], loaded: false };

export type FavouritesAction = { type: "load"; stored: unknown } | { type: "toggle"; slug: string } | { type: "clear" };

export function favouritesReducer(state: FavouritesState, action: FavouritesAction, known: readonly string[]): FavouritesState {
  switch (action.type) {
    case "load":
      return { slugs: restoreFavourites(action.stored, known), loaded: true };
    case "toggle":
      if (!known.includes(action.slug)) return state;
      return {
        ...state,
        slugs: state.slugs.includes(action.slug) ? state.slugs.filter((slug) => slug !== action.slug) : [...state.slugs, action.slug],
      };
    case "clear":
      return { ...state, slugs: [] };
  }
}
