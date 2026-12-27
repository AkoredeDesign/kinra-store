import Link from "next/link";
import type { CSSProperties } from "react";
import iconButton from "@/components/ui/icon-button.module.css";
import { CloseIcon } from "@/components/ui/icons";
import { Overlay } from "@/components/ui/overlay";
import { mainLinks, PREFETCH_NAV } from "@/lib/navigation";
import styles from "./mobile-menu.module.css";

export function MobileMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Overlay open={open} onClose={onClose} label="Menu" className={styles.menu} dark>
      <div className={styles.inner}>
        <div className={styles.top}>
          <p className="wordmark-nav" aria-hidden="true">
            KINRA
          </p>
          <button type="button" className={iconButton.iconButton} aria-label="Close menu" onClick={onClose}>
            <CloseIcon />
          </button>
        </div>
        <nav aria-label="Menu">
          <ul>
            {mainLinks.map(({ label, href }, i) => (
              <li key={href} className={styles.item} style={{ "--i": i } as CSSProperties}>
                <Link href={href} prefetch={PREFETCH_NAV} className={`display-3 ${styles.link}`} onClick={onClose}>
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </Overlay>
  );
}
