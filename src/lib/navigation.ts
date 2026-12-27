export interface NavLink {
  label: string;
  href: string;
}

export const collectionLinks: NavLink[] = [
  { label: "Leggings", href: "/collections/leggings" },
  { label: "Tops and bras", href: "/collections/tops-and-bras" },
  { label: "Sets", href: "/collections/sets" },
  { label: "Layers", href: "/collections/layers" },
];

export const mainLinks: NavLink[] = [
  { label: "Shop", href: "/collections" },
  ...collectionLinks,
  { label: "About", href: "/about" },
];

export const footerColumns: { title: string; links: NavLink[] }[] = [
  { title: "Shop", links: collectionLinks },
  {
    title: "Help",
    links: [
      { label: "Size guide", href: "/size-guide" },
      { label: "Care", href: "/care" },
      { label: "Shipping and returns", href: "/shipping-and-returns" },
      { label: "FAQ", href: "/faq" },
      { label: "Contact", href: "/contact" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About", href: "/about" },
      { label: "Privacy", href: "/privacy" },
      { label: "Terms", href: "/terms" },
    ],
  },
];

/**
 * Passed to every link above. Most of these pages arrive in Phases 2 and 5, and
 * prefetching a missing page logs a 404. Delete it once they all exist.
 */
export const PREFETCH_NAV = false;
