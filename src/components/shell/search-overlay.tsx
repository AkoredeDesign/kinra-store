import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent, type KeyboardEvent } from "react";
import { LinePhoto } from "@/components/bag/bag-line";
import { useBag } from "@/components/bag/bag-provider";
import { SearchSuggestions } from "@/components/search/search-suggestions";
import { Button } from "@/components/ui/Button";
import iconButton from "@/components/ui/icon-button.module.css";
import { CloseIcon, SearchIcon } from "@/components/ui/icons";
import { Overlay } from "@/components/ui/overlay";
import { collections } from "@/data/collections";
import { formatMoney } from "@/lib/bag-math";
import { productHref } from "@/lib/product-href";
import { cleanQuery, MAX_QUERY, results, searchHref, searchProducts, type Searchable } from "@/lib/search";
import styles from "./search-overlay.module.css";

const SHOWN = 5;

/** Searches in the browser: nothing is sent while typing, and no link is prefetched. */
export function SearchOverlay({ index, open, onClose }: { index: Searchable[]; open: boolean; onClose: () => void }) {
  const router = useRouter();
  const { catalogue } = useBag();
  const [typed, setTyped] = useState("");
  const query = cleanQuery(typed);
  const found = searchProducts(index, query);

  function close() {
    setTyped("");
    onClose();
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!query) return;
    router.push(searchHref(query));
    close();
  }

  // On its own, Esc in a search field only empties it.
  function closeOnEscape(event: KeyboardEvent) {
    if (event.key !== "Escape") return;
    event.preventDefault();
    close();
  }

  return (
    <Overlay open={open} onClose={close} label="Search" className={styles.sheet}>
      <div className={styles.inner}>
        <form role="search" className={styles.bar} onSubmit={submit}>
          <label className={styles.field}>
            <SearchIcon />
            <input
              type="search"
              aria-label="Search products"
              placeholder="Search"
              autoComplete="off"
              enterKeyHint="search"
              maxLength={MAX_QUERY}
              data-autofocus
              className={styles.input}
              value={typed}
              onChange={(event) => setTyped(event.target.value)}
              onKeyDown={closeOnEscape}
            />
          </label>
          <button type="button" className={iconButton.iconButton} aria-label="Close search" onClick={close}>
            <CloseIcon />
          </button>
        </form>
        <p role="status" className={query ? styles.count : "visually-hidden"}>
          {query && results(found.length)}
        </p>
        {found.length > 0 && (
          <>
            <ul className={styles.results} aria-label="Results">
              {found.slice(0, SHOWN).map(({ product: { slug, name, collection, colourways }, colourway: { colour } }) => (
                <li key={slug}>
                  <Link href={productHref(slug, colour, colourways[0]!.colour === colour)} prefetch={false} className={styles.result} onClick={close}>
                    <LinePhoto photo={catalogue[slug]?.colourways[colour]?.photo} />
                    <span className={styles.text}>
                      <span className={styles.name}>{name}</span>
                      <span className={styles.muted}>{collections.find((c) => c.slug === collection)?.name}</span>
                    </span>
                    <span>{formatMoney(catalogue[slug]?.price ?? 0)}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <div>
              <Button href={searchHref(query)} prefetch={false} onClick={close}>
                See all {results(found.length)}
              </Button>
            </div>
          </>
        )}
        {query && found.length === 0 && <p className={styles.none}>No pieces match “{query}”.</p>}
        {found.length === 0 && <SearchSuggestions onNavigate={close} />}
      </div>
    </Overlay>
  );
}
