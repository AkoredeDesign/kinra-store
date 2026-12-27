import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Parallax } from "@/components/motion/parallax";
import { Reveal } from "@/components/motion/reveal";
import { ScrollBand } from "@/components/motion/scroll-band";
import { SplitHeading } from "@/components/motion/split-heading";
import styles from "./motion.module.css";

/* Development only: each motion helper, for testing and measuring. */
export const metadata: Metadata = { title: "Motion helpers" };

export default function MotionPage() {
  if (process.env.NODE_ENV === "production") notFound();

  return (
    <main className={styles.page}>
      <section className={styles.section}>
        <h1 className="display-2">Motion helpers</h1>
        <p>Scroll down. Each helper plays below the first screen.</p>
      </section>
      <section className={styles.section} data-helper="reveal">
        <p className="label">Reveal</p>
        <div className={styles.cards}>
          {[0, 1, 2].map((i) => (
            <Reveal key={i} index={i} className={styles.card}>
              Card {i + 1}
            </Reveal>
          ))}
        </div>
      </section>
      <section className={styles.section} data-helper="split-heading">
        <p className="label">SplitHeading</p>
        <SplitHeading text="Cut plainly, with fine seams and a smooth waistband" className={`display-2 ${styles.heading}`} />
      </section>
      <section className={styles.band} data-helper="scroll-band" data-surface="dark">
        <p className={`label ${styles.bandLabel}`}>ScrollBand: made for</p>
        <ScrollBand words={["Run", "Studio", "Train", "Rest"]} />
      </section>
      <section className={styles.section} data-helper="parallax">
        <p className="label">Parallax</p>
        <Parallax className={styles.frame}>
          <div className={styles.stripes} />
        </Parallax>
      </section>
      <section className={styles.section}>
        <p>End of the page.</p>
      </section>
    </main>
  );
}
