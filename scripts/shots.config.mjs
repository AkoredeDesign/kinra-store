// Screenshot sets for npm run shots -- <name>. At most 6 per set.
// size: phone | tablet | laptop | desktop. selector: capture that whole
// element (even if taller than the screen) instead of the viewport.
// click: the accessible name of a button to press first.
// open: a selector to click first, for what is no button.
// hover: a selector to point at first.
// with: a second selector, captured together with selector.
// scrollTo: scroll to an element first, and past it by `past` screens.
// clip: capture only this part of the viewport.
// type: text to type after the click.
// bag: true starts with the pieces in sampleBag and sampleFavourites.
// order: true starts with a demo order that was just placed.
export const sizes = {
  phone: { width: 390, height: 844 },
  tablet: { width: 768, height: 1024 },
  laptop: { width: 1280, height: 800 },
  desktop: { width: 1440, height: 900 },
  og: { width: 1200, height: 630 },
};

/** Stored under the key in src/lib/bag.ts. */
export const sampleBag = [
  { slug: "mira", colour: "black", size: "m", qty: 1 },
  { slug: "odessa", colour: "ivory", size: "s", qty: 2 },
];

/** Stored under the key in src/lib/favourites.ts. */
export const sampleFavourites = ["mira", "thalia", "wren"];

/** Stored under the key in src/lib/order.ts. */
export const sampleOrder = {
  number: "KN-7QX4MB",
  lines: [
    { ...sampleBag[0], name: "Mira high-waist full length", price: 98_00 },
    { ...sampleBag[1], name: "Odessa crop tank", price: 58_00 },
  ],
  subtotal: 214_00,
  shipping: 0,
  total: 214_00,
};

/** Sets of pages that are a 404 in production. */
export const devSets = [];

export const shots = {
  // The favicon in a browser tab is a picture of a real window: it was not taken with this script.
  "phase-7": [{ name: "share-card", path: "/og/default.jpg", size: "og" }],
  "phase-5": [
    { name: "about", path: "/about", size: "desktop" },
    { name: "about", path: "/about", size: "phone" },
    { name: "faq-open", path: "/faq", size: "desktop", open: "summary" },
    { name: "contact", path: "/contact", size: "phone" },
  ],
  "phase-4b": [
    { name: "band", path: "/", size: "phone", scrollTo: "[data-band]", past: -0.45 },
    { name: "band", path: "/", size: "desktop", scrollTo: "[data-band]", past: -0.45 },
  ],
  "phase-4": [
    { name: "cart", path: "/cart", size: "desktop", bag: true },
    { name: "cart", path: "/cart", size: "phone", bag: true },
    { name: "favourites", path: "/favourites", size: "desktop", bag: true },
    { name: "search", path: "/collections", size: "desktop", click: "Search", type: "legg" },
    { name: "checkout", path: "/checkout", size: "desktop", bag: true },
    { name: "confirmation", path: "/checkout/confirmation", size: "phone", order: true },
  ],
  "phase-3e": [
    { name: "details-1", path: "/", size: "phone", scrollTo: "section[aria-labelledby=details-title]", past: 0.14 },
    { name: "details-2", path: "/", size: "phone", scrollTo: "section[aria-labelledby=details-title]", past: 0.65 },
    { name: "details-3", path: "/", size: "phone", scrollTo: "section[aria-labelledby=details-title]", past: 1.33 },
    { name: "hero", path: "/", size: "desktop" },
  ],
  "phase-3d": [
    { name: "edit-card", path: "/", size: "phone", selector: "ul[aria-label='The Edit'] > li" },
    { name: "collection-card", path: "/collections/leggings", size: "phone", selector: "ul[aria-label=Products] > li" },
    { name: "hero-to-edit", path: "/", size: "phone", scrollTo: "#edit-title", past: -0.4 },
    { name: "footer-end", path: "/", size: "desktop", scrollTo: "footer", past: 5 },
  ],
  "phase-3c": [
    { name: "hero", path: "/", size: "desktop" },
    { name: "the-edit", path: "/", size: "desktop", scrollTo: "section[aria-labelledby=edit-title]", past: -0.15 },
    { name: "the-edit", path: "/", size: "phone", scrollTo: "section[aria-labelledby=edit-title]", past: -0.15 },
    { name: "product", path: "/products/mira", size: "desktop" },
    { name: "product", path: "/products/mira", size: "phone" },
    { name: "glass-button", path: "/", size: "desktop", selector: "ul[aria-label=Collections] a", hover: "ul[aria-label=Collections] a >> nth=0" },
  ],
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
  "phase-3": [
    { name: "home-top", path: "/", size: "desktop" },
    { name: "home-top", path: "/", size: "phone" },
    { name: "collections-activities", path: "/", size: "desktop", selector: "section[aria-labelledby=collections-title]", with: "section[aria-labelledby=activities-title]" },
    { name: "detail-story", path: "/", size: "desktop", scrollTo: "section[aria-labelledby=details-title]", past: 1 },
    { name: "mid-page", path: "/", size: "phone", scrollTo: "section[aria-labelledby=edit-title]", past: -0.15 },
    { name: "header-glass-light", path: "/", size: "desktop", clip: { x: 0, y: 0, width: 1440, height: 130 } },
  ],
  "phase-3b": [
    { name: "activities", path: "/", size: "desktop", selector: "section[aria-labelledby=activities-title]" },
    { name: "detail-story", path: "/", size: "desktop", scrollTo: "section[aria-labelledby=details-title]", past: 1 },
    { name: "activities", path: "/", size: "phone", selector: "section[aria-labelledby=activities-title]", scrollTo: "section[aria-labelledby=activities-title]", past: 0 },
  ],
  "phase-2b": [
    { name: "product", path: "/products/mira", size: "desktop" },
    { name: "product", path: "/products/mira", size: "phone" },
    { name: "quick-add", path: "/collections/leggings", size: "desktop", click: "Quick add: Mira high-waist full length, Black" },
    { name: "drawer", path: "/products/mira", size: "desktop", bag: true, click: "Bag, 3 items" },
    { name: "drawer", path: "/products/mira", size: "phone", bag: true, click: "Bag, 3 items" },
    { name: "reviews", path: "/products/mira", size: "desktop", selector: "section[aria-labelledby=reviews-title]" },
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
