// Screenshot sets for npm run shots -- <name>. At most 6 per set.
// size: phone | tablet | laptop | desktop. selector: capture that whole
// element (even if taller than the screen) instead of the viewport.
// click: the accessible name of a button to press first.
// hover: a selector to point at first.
export const sizes = {
  phone: { width: 390, height: 844 },
  tablet: { width: 768, height: 1024 },
  laptop: { width: 1280, height: 800 },
  desktop: { width: 1440, height: 900 },
};

/** Sets of pages that are a 404 in production. */
export const devSets = [];

export const shots = {
  "phase-0": [
    { name: "home", path: "/", size: "phone" },
    { name: "home", path: "/", size: "laptop" },
    { name: "wordmark", path: "/", size: "laptop", selector: "h1" },
  ],
  "phase-1b": [
    { name: "home", path: "/", size: "desktop" },
    { name: "home", path: "/", size: "phone" },
    { name: "menu-open", path: "/", size: "phone", click: "Menu" },
    { name: "bag-open", path: "/", size: "desktop", click: "Bag" },
    { name: "footer", path: "/", size: "desktop", selector: "footer" },
    { name: "footer", path: "/", size: "phone", selector: "footer" },
  ],
  "phase-2a": [
    { name: "collections", path: "/collections", size: "desktop" },
    { name: "leggings", path: "/collections/leggings", size: "desktop" },
    { name: "leggings", path: "/collections/leggings", size: "phone" },
    { name: "filter-sheet", path: "/collections/leggings?colour=black", size: "phone", click: "Filters (1)" },
    { name: "card-hover", path: "/collections/sets", size: "desktop", hover: 'a[href="/products/ione"]' },
    { name: "empty", path: "/collections/leggings?activity=run&colour=graphite", size: "desktop" },
  ],
};
