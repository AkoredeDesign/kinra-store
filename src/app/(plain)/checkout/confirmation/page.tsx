import type { Metadata } from "next";
import { Confirmation } from "@/components/checkout/confirmation";

export const metadata: Metadata = { title: "Concept order", alternates: { canonical: "/checkout/confirmation" } };

export default function ConfirmationPage() {
  return <Confirmation />;
}
