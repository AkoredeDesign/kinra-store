"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { prefersReducedMotion } from "@/lib/in-view";
import { motionTokens, ms } from "@/lib/motion";
import styles from "./gallery.module.css";

interface GalleryView {
  name: string;
  photo: ReactNode;
  thumb: ReactNode;
}

/**
 * The views lie in a row that snaps, so a swipe is the browser's own. A
 * thumbnail or an arrow key jumps along the row, and the photo that was showing
 * stays on top and fades away, so the stage is never empty.
 */
export function GalleryStage({ label, views }: { label: string; views: GalleryView[] }) {
  const track = useRef<HTMLUListElement>(null);
  const fade = useRef<Animation | null>(null);
  /** The newest choice: an earlier one that is still loading gives way to it. */
  const wanted = useRef(0);
  const [current, setCurrent] = useState(0);

  const photoAt = (index: number) => track.current?.children[index]?.firstElementChild;

  // The other views load once the first has, so that a swipe finds them there.
  useEffect(() => {
    const [first, ...others] = track.current?.querySelectorAll("img") ?? [];
    if (!first) return;
    const load = () => others.forEach((image) => (image.loading = "eager"));
    if (first.complete) load();
    else first.addEventListener("load", load, { once: true });
    return () => first.removeEventListener("load", load);
  }, []);

  function onScroll() {
    const row = track.current;
    if (!row) return;
    const index = Math.min(views.length - 1, Math.max(0, Math.round(row.scrollLeft / row.clientWidth)));
    wanted.current = index;
    setCurrent(index);
  }

  async function show(index: number) {
    const row = track.current;
    if (!row || index < 0 || index >= views.length || index === wanted.current) return;
    wanted.current = index;
    setCurrent(index);
    const image = photoAt(index)?.querySelector("img");
    if (image) {
      image.loading = "eager";
      // A photo that cannot be read still gets its turn.
      await image.decode().catch(() => undefined);
    }
    if (wanted.current !== index) return;

    const from = Math.round(row.scrollLeft / row.clientWidth);
    fade.current?.cancel();
    const old = photoAt(from);
    row.scrollTo({ left: index * row.clientWidth, behavior: "instant" });
    if (!old || from === index || prefersReducedMotion()) return;
    // Held where the new photo now is, above it.
    const held = { transform: `translateX(${(index - from) * 100}%)`, zIndex: 1 };
    fade.current = old.animate(
      [
        { ...held, opacity: 1 },
        { ...held, opacity: 0 },
      ],
      { duration: ms("--motion-duration-slide"), easing: motionTokens["--motion-ease"] },
    );
  }

  function onKeyDown(event: KeyboardEvent) {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!step) return;
    // Not the browser's own scroll as well.
    event.preventDefault();
    void show(current + step);
  }

  return (
    <div className={styles.frame}>
      <div className={styles.stage}>
        <ul ref={track} className={styles.track} aria-label={label} tabIndex={0} onScroll={onScroll} onKeyDown={onKeyDown}>
          {views.map(({ name, photo }) => (
            <li key={name} className={styles.slide}>
              <div className={styles.photo}>{photo}</div>
            </li>
          ))}
        </ul>
        <div className={styles.segments} aria-hidden="true">
          {views.map(({ name }, i) => (
            <span key={name} className={styles.segment} data-active={i === current} />
          ))}
        </div>
        <div className={styles.thumbs} data-surface="dark">
          {views.map(({ name, thumb }, i) => (
            <button key={name} type="button" className={styles.thumb} aria-label={`Show ${name}`} aria-pressed={i === current} onClick={() => void show(i)}>
              {thumb}
            </button>
          ))}
        </div>
      </div>
      <p aria-live="polite" className="visually-hidden">
        Image {current + 1} of {views.length}
      </p>
    </div>
  );
}
