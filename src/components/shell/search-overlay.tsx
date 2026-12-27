import iconButton from "@/components/ui/icon-button.module.css";
import { CloseIcon, SearchIcon } from "@/components/ui/icons";
import { Overlay } from "@/components/ui/overlay";
import styles from "./search-overlay.module.css";

/** The shell only: Phase 4 adds the search. */
export function SearchOverlay({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Overlay open={open} onClose={onClose} label="Search" className={styles.sheet}>
      <div className={styles.inner}>
        <div className={styles.bar}>
          <label className={styles.field}>
            <SearchIcon />
            <input type="search" aria-label="Search products" placeholder="Search" autoComplete="off" data-autofocus className={styles.input} />
          </label>
          <button type="button" className={iconButton.iconButton} aria-label="Close search" onClick={onClose}>
            <CloseIcon />
          </button>
        </div>
        <p className={styles.empty}>Search arrives with the shop pages</p>
      </div>
    </Overlay>
  );
}
