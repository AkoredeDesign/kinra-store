"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useState, type ReactNode } from "react";
import { FAVOURITES_STORAGE_KEY, favouritesReducer, noFavourites, type FavouritesAction, type FavouritesState } from "@/lib/favourites";
import { onStoredChange, readStored, writeStored } from "@/lib/stored";

interface Favourites {
  /** False until the stored list has been read. */
  loaded: boolean;
  slugs: string[];
  /** Adds or removes, and says so. `name` is what the message calls the piece. */
  toggle: (slug: string, name: string) => void;
  clear: () => void;
}

const FavouritesContext = createContext<Favourites | null>(null);

export function FavouritesProvider({ known, children }: { known: string[]; children: ReactNode }) {
  const [{ slugs, loaded }, dispatch] = useReducer(
    (state: FavouritesState, action: FavouritesAction) => favouritesReducer(state, action, known),
    noFavourites,
  );
  const [message, setMessage] = useState("");

  // After mount, so that the first render matches the server's.
  useEffect(() => {
    const load = () => dispatch({ type: "load", stored: readStored(FAVOURITES_STORAGE_KEY) });
    load();
    return onStoredChange(FAVOURITES_STORAGE_KEY, load);
  }, []);

  useEffect(() => {
    if (loaded) writeStored(FAVOURITES_STORAGE_KEY, slugs);
  }, [slugs, loaded]);

  const toggle = useCallback(
    (slug: string, name: string) => {
      setMessage(slugs.includes(slug) ? `${name} removed from favourites.` : `${name} added to favourites.`);
      dispatch({ type: "toggle", slug });
    },
    [slugs],
  );
  const clear = useCallback(() => {
    setMessage("Favourites cleared.");
    dispatch({ type: "clear" });
  }, []);

  const favourites = useMemo<Favourites>(() => ({ loaded, slugs, toggle, clear }), [loaded, slugs, toggle, clear]);
  return (
    <FavouritesContext value={favourites}>
      {/* Before the page: after the footer it would add a pixel below it. */}
      <p role="status" className="visually-hidden">
        {message}
      </p>
      {children}
    </FavouritesContext>
  );
}

export function useFavourites(): Favourites {
  const favourites = useContext(FavouritesContext);
  if (!favourites) throw new Error("useFavourites needs a FavouritesProvider above it.");
  return favourites;
}
