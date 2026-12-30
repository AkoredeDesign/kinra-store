import type { Metadata } from "next";
import { Reveal } from "@/components/motion/reveal";
import { SplitHeading } from "@/components/motion/split-heading";
import { SiteShell } from "@/components/shell/site-shell";
import { Button } from "@/components/ui/Button";
import styles from "./(plain)/page.module.css";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <SiteShell tone="light">
      <div className={styles.page}>
        <SplitHeading as="h1" text="Page not found" className="display-3" />
        <Reveal index={1} className={styles.empty}>
          <p className="body-lg">There is nothing at this address.</p>
          <Button href="/collections">Shop all</Button>
        </Reveal>
      </div>
    </SiteShell>
  );
}
