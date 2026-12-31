import type { Metadata, Viewport } from "next";
import { BagDrawer } from "@/components/bag/bag-drawer";
import { BagProvider } from "@/components/bag/bag-provider";
import { FavouritesProvider } from "@/components/favourites/favourites-provider";
import { SmoothScroll } from "@/components/motion/smooth-scroll";
import { products } from "@/data/products";
import brand from "@/generated/brand.json";
import { buildBagCatalogue } from "@/lib/bag-catalogue";
import { CONCEPT_NOTICE, SITE_NAME } from "@/lib/site";
import { SITE_URL } from "@/lib/site-url";
import { fontVariables } from "./fonts";
import "@/styles/tokens.css";
import "@/styles/typography.css";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SITE_NAME, template: `%s | ${SITE_NAME}` },
  description: CONCEPT_NOTICE,
  // Also sent as an X-Robots-Tag header (next.config.ts). robots.txt allows
  // crawling, so that crawlers can see it.
  robots: { index: false, follow: false },
  // Written by npm run brand:icons.
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml", sizes: "any" },
      { url: "/icon-32.png", type: "image/png", sizes: "32x32" },
    ],
    shortcut: "/favicon.ico",
    apple: { url: "/apple-touch-icon.png", sizes: "180x180" },
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  colorScheme: "light",
  themeColor: brand.themeColor,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={fontVariables}>
      <body>
        <BagProvider catalogue={buildBagCatalogue()}>
          <FavouritesProvider known={products.map((p) => p.slug)}>
            {children}
            <BagDrawer />
          </FavouritesProvider>
        </BagProvider>
        <SmoothScroll />
      </body>
    </html>
  );
}
