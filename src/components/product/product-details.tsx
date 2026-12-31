import { Accordion } from "@/components/ui/accordion";
import type { Product } from "@/data/types";
import { SHIPPING_POLICY } from "@/lib/site";

export function ProductDetails({ product: { fit, fabric, care } }: { product: Product }) {
  return (
    <Accordion
      items={[
        { title: "Fit", content: <p>{fit}</p> },
        { title: "Fabric", content: <p>{fabric}</p> },
        { title: "Care", content: <p>{care}</p> },
        { title: "Shipping and returns", content: SHIPPING_POLICY.map((line) => <p key={line}>{line}</p>) },
      ]}
    />
  );
}
