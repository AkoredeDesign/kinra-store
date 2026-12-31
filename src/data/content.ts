// All copy of the content pages, approved by the owner: change nothing here without them.
// Checked by tests/e2e/data.spec.ts. Only relative imports, as in the other data files.
import { SIZE_GUIDE_INTRO, SIZE_GUIDE_LABEL } from "./size-guide";

/** A list is an array inside the body; everything else is a paragraph. */
export interface ContentSectionCopy {
  title: string;
  body: (string | string[])[];
}

export interface ContentPageCopy {
  path: string;
  /** In the browser tab and on the share card. */
  tab: string;
  eyebrow: string;
  title: string;
  intro?: string;
  /** Only in the metadata. */
  description: string;
  /** The share card: a key in src/generated/images.json. */
  image: { key: string; alt: string };
}

export interface FaqItem {
  question: string;
  answer: string;
  /** Turns these words of the answer into a link. */
  link?: { text: string; href: string };
}

export const ECOM_ELEVATE = { label: "Visit Ecom Elevate", href: "https://ecomelevatehq.com" };
export const NEW_TAB = "(opens in a new tab)";

const HERO_IMAGE = { key: "hero/desktop", alt: "A woman in a black sports bra and leggings, in a bright cream room" };
const SEAM_IMAGE = { key: "details/seam", alt: "Close view of a stitched seam on matte black fabric" };
const STUDIO_IMAGE = { key: "activities/studio", alt: "A woman in a champagne bra and leggings sitting on a mat in a bright cream room" };

const AI_IMAGES = "All photography on this site was generated with AI. The people shown are not real, and the garments are design concepts.";

/** ISO, for <time>, and as it is shown. */
export const LAST_UPDATED = { label: "Last updated:", iso: "2026-12-31", date: "31 December 2026" };

/* About */

export const about: ContentPageCopy = {
  path: "/about",
  tab: "About",
  eyebrow: "About",
  title: "About Kinra",
  intro:
    "Kinra is a women's activewear concept store. The name comes from \"kinetic\", the word for movement. The idea is simple: clothes that let you move, in quiet colours.",
  description: "Kinra is a women's activewear concept store.",
  image: STUDIO_IMAGE,
};

/** The swatches stand below the first. */
export const aboutSections: ContentSectionCopy[] = [
  {
    title: "Four collections",
    body: [
      "Twelve pieces across Leggings, Tops and bras, Sets and Layers, each in two of four colours: Black, Ivory, Champagne and Graphite. Sizes run from XS to XL.",
    ],
  },
  {
    title: "Quiet by design",
    body: ["Black, white and one soft champagne accent. Short sentences, plain words and slow movement on the page. Nothing here is meant to shout."],
  },
  {
    title: "A concept store",
    body: [
      "Kinra is not a real shop. It is a portfolio project by Ecom Elevate: a complete storefront with collections, filters, a working bag, favourites, search and a demo checkout, designed and built from scratch. Nothing on this site is for sale, and no orders are taken.",
    ],
  },
  {
    title: "About the images",
    body: [`${AI_IMAGES} The reviews are sample reviews written for this concept store and are labelled as such.`],
  },
  {
    title: "Made by Ecom Elevate",
    body: ["Ecom Elevate designs and builds custom online stores. Kinra is one of its showcase projects."],
  },
];

export const aboutPhotos = { studio: STUDIO_IMAGE, detail: SEAM_IMAGE };

/* FAQ */

export const faq: ContentPageCopy = {
  path: "/faq",
  tab: "FAQ",
  eyebrow: "Help",
  title: "FAQ",
  description: "Kinra is a concept store made by Ecom Elevate. No real orders are taken and nothing is shipped.",
  image: HERO_IMAGE,
};

export const faqGroups: { title: string; items: FaqItem[] }[] = [
  {
    title: "Orders and delivery",
    items: [
      { question: "Is Kinra a real store?", answer: "No. Kinra is a concept store made by Ecom Elevate. No real orders are taken and nothing is shipped." },
      { question: "How much is delivery?", answer: "Standard delivery is $10. Orders of $150 or more ship free." },
      { question: "Which countries do you deliver to?", answer: "In this concept: the United States, the United Kingdom, Canada, Australia and Nigeria." },
      {
        question: "Can I place an order?",
        answer: "You can go through the demo checkout to see how it works. No payment is taken, nothing is sent and no order is placed.",
      },
    ],
  },
  {
    title: "Sizing and fit",
    items: [
      { question: "Which sizes are available?", answer: "XS, S, M, L and XL. Availability is shown on each product page, and sold-out sizes are marked." },
      {
        question: "How do I choose my size?",
        answer: "Open the size guide on any product page, then read the fit note for that piece. The sample reviews also include fit feedback.",
      },
    ],
  },
  {
    title: "Returns and exchanges",
    items: [
      { question: "How long do I have to return something?", answer: "30 days from delivery. Items should be unworn and unwashed." },
      { question: "Can I exchange for another size?", answer: "Yes. Size exchanges are free." },
    ],
  },
  {
    title: "Care",
    items: [
      {
        question: "How should I wash my pieces?",
        answer: "Machine wash cold on a gentle cycle, turn pieces inside out, and hang or lay flat to dry. See the Care page for the full notes.",
        link: { text: "Care page", href: "/care" },
      },
    ],
  },
  {
    title: "About the concept",
    items: [
      { question: "Are the photos real?", answer: `No. ${AI_IMAGES}` },
      { question: "Are the reviews real?", answer: "No. They are sample reviews written for this concept store and are labelled as such." },
      {
        question: "Is my information stored?",
        answer: "Your bag and favourites are saved in your own browser only. The forms on this site send nothing. See the Privacy page.",
        link: { text: "Privacy page", href: "/privacy" },
      },
      {
        question: "Who made this site?",
        answer: "Ecom Elevate, which designs and builds custom online stores. Visit ecomelevatehq.com.",
        link: { text: "ecomelevatehq.com", href: ECOM_ELEVATE.href },
      },
    ],
  },
];

/* Care. It must agree with the care line of every product in products.ts, which
   all say to hang or lay flat to dry: so nothing here about tumble drying. */

export const care: ContentPageCopy = {
  path: "/care",
  tab: "Care",
  eyebrow: "Help",
  title: "Care",
  intro: "Simple care keeps your pieces looking as they should. Each product page lists its own care line; these notes apply across the range.",
  description: "Simple care keeps your pieces looking as they should.",
  image: { key: "details/rib-knit", alt: "Close view of folded ivory rib knit" },
};

export const careSections: ContentSectionCopy[] = [
  {
    title: "Washing",
    body: [["Machine wash cold on a gentle cycle.", "Turn pieces inside out.", "Wash with similar colours.", "Use a mild detergent.", "Avoid bleach."]],
  },
  { title: "Drying", body: [["Hang or lay flat to dry.", "Avoid high heat."]] },
  { title: "Storing", body: ["Store folded or hung, away from direct sunlight."] },
  {
    title: "Colours",
    body: ["Black and Graphite can show lint, and Ivory and Champagne can show marks more easily. Wash light and dark pieces separately."],
  },
];

export const careNote = "Kinra is a concept store and its pieces are design concepts. These notes show how care guidance would read.";

/* Shipping and returns */

export const shipping: ContentPageCopy = {
  path: "/shipping-and-returns",
  tab: "Shipping and returns",
  eyebrow: "Help",
  title: "Shipping and returns",
  description: "Concept store. No parcels are sent and no refunds are made. This page shows how the policies would read in a live store.",
  image: HERO_IMAGE,
};

export const shippingNote = shipping.description;

export const shippingSections: ContentSectionCopy[] = [
  {
    title: "Delivery",
    body: [
      "Prices are in US dollars. Standard delivery is $10. Orders of $150 or more ship free.",
      "In this concept, delivery is available to the United States, the United Kingdom, Canada, Australia and Nigeria.",
    ],
  },
  { title: "Returns", body: ["You have 30 days from delivery to return an item. Items should be unworn and unwashed."] },
  { title: "Exchanges", body: ["Size exchanges are free."] },
  { title: "How it would work", body: ["In a live store you would contact us with your order number, and we would send return instructions."] },
];

/* Size guide: the text and measurements of the product page's guide. */

export const sizeGuidePage: ContentPageCopy = {
  path: "/size-guide",
  tab: "Size guide",
  eyebrow: "Help",
  title: "Size guide",
  intro: SIZE_GUIDE_INTRO,
  description: SIZE_GUIDE_INTRO,
  image: { key: "details/waistband", alt: "Close view of the high waistband of a pair of black leggings" },
};

export const sizeGuideNote = SIZE_GUIDE_LABEL;

/* Contact */

export const contact: ContentPageCopy = {
  path: "/contact",
  tab: "Contact",
  eyebrow: "Help",
  title: "Contact",
  intro: "Kinra is a concept store, so messages sent here are not delivered. The form below shows how contact would work.",
  description: "Kinra is a concept store, so messages sent here are not delivered.",
  image: HERO_IMAGE,
};

export const contactForm = {
  name: { label: "Name", missing: "Enter a name." },
  /** Its errors are those of the checkout's email field. */
  email: { label: "Email" },
  topic: {
    label: "Topic",
    placeholder: "Select a topic",
    missing: "Select a topic.",
    options: ["Order question", "Sizing", "Returns", "Other"],
  },
  message: { label: "Message", missing: "Enter a message." },
  submit: "Send message",
  success: "Thank you. This is a concept store, so your message was not sent and nothing was saved.",
  warning: "Please do not enter real personal details.",
};

export const contactSection: ContentSectionCopy = {
  title: "Looking for the people behind Kinra?",
  body: ["Ecom Elevate designs and builds custom online stores."],
};

/* Privacy. Every sentence describes what the code does: change both together. */

export const privacy: ContentPageCopy = {
  path: "/privacy",
  tab: "Privacy",
  eyebrow: "Legal",
  title: "Privacy",
  intro: "Kinra is a concept store. It has no accounts, takes no payments and does not collect personal data. This page explains what the site stores and where.",
  description: "Kinra is a concept store. It has no accounts, takes no payments and does not collect personal data.",
  image: SEAM_IMAGE,
};

export const privacySections: ContentSectionCopy[] = [
  {
    title: "What stays on your device",
    body: [
      "Your bag and favourites are saved in your browser's local storage so they are still there when you return. They are never sent to us. A demo order summary is kept in your browser's session storage only until the confirmation page has been shown, then it is removed. You can clear all of it at any time by clearing this site's data in your browser.",
    ],
  },
  {
    title: "Forms",
    body: [
      "The checkout, contact and newsletter forms are demonstrations. What you type is not sent anywhere and is not saved. Please do not enter real personal details.",
    ],
  },
  { title: "No tracking", body: ["The site does not use analytics, advertising or tracking cookies."] },
  {
    title: "Hosting",
    body: [
      // The sentence on search: docs/kinra-brief.md asks for it.
      "The site is hosted on Vercel. Like most hosts, Vercel may keep standard server logs, such as IP addresses and request times, to run the service. When you open the search page, the words you searched for are part of its address, so the host receives them too. Those logs are handled by the host under its own policies.",
    ],
  },
  {
    title: "Links to other sites",
    body: ["The footer links to Ecom Elevate's social profiles, and some pages link to ecomelevatehq.com. Their own privacy policies apply there."],
  },
  { title: "Changes", body: ["If this page changes, the date below changes."] },
];

/* Terms */

export const terms: ContentPageCopy = {
  path: "/terms",
  tab: "Terms",
  eyebrow: "Legal",
  title: "Terms",
  intro: "Please read this before using Kinra.",
  description: "Kinra is a fictional store created by Ecom Elevate to demonstrate storefront design and development.",
  image: SEAM_IMAGE,
};

export const termsSections: ContentSectionCopy[] = [
  {
    title: "A concept store",
    body: [
      "Kinra is a fictional store created by Ecom Elevate to demonstrate storefront design and development. It does not sell products, take payments or fulfil orders.",
    ],
  },
  { title: "Products and prices", body: ["Products, prices, sizes and policies are illustrative. Nothing shown is an offer for sale."] },
  { title: "Images and reviews", body: [`${AI_IMAGES} Reviews are samples written for this concept store.`] },
  { title: "No real details", body: ["Do not enter real personal or payment information in any form on this site."] },
  {
    title: "Ownership",
    body: [
      "The design, code and written content of this site belong to Ecom Elevate. Kinra is a fictional brand name; any resemblance to an existing business is unintentional.",
    ],
  },
  { title: "Links", body: ["Links to other sites are provided for convenience. Ecom Elevate is not responsible for their content."] },
  {
    title: "No warranty",
    body: ["The site is provided as is, for demonstration only. Ecom Elevate is not liable for any loss arising from its use."],
  },
  { title: "Changes", body: ["These terms may change. The date below shows the latest version."] },
];

/* The row of buttons at the end of a page */

export const RELATED = "Related";
export const helpPages = [faq, care, shipping, contact];
export const legalPages = [privacy, terms];
export const contentPages = [about, sizeGuidePage, care, shipping, faq, contact, privacy, terms];
