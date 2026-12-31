import type { Metadata } from "next";
import { Confirmation } from "@/components/checkout/confirmation";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Concept order",
  description: "The confirmation of a demo order. No order was placed, no payment was taken and nothing is shipped.",
  path: "/checkout/confirmation",
});

export default function ConfirmationPage() {
  return <Confirmation />;
}
