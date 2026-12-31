"use client";

import { useState } from "react";
import iconButton from "@/components/ui/icon-button.module.css";
import { CloseIcon } from "@/components/ui/icons";
import { Overlay } from "@/components/ui/overlay";
import { SIZE_GUIDE_INTRO, SIZE_GUIDE_LABEL } from "@/data/size-guide";
import styles from "./size-guide.module.css";
import { SizeTable } from "./size-table";

export function SizeGuide() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        className={styles.trigger}
        aria-haspopup="dialog"
        onClick={(event) => {
          // Safari does not focus a clicked button, and focus returns to it.
          event.currentTarget.focus();
          setOpen(true);
        }}
      >
        Size guide
      </button>
      <Overlay open={open} onClose={() => setOpen(false)} label="Size guide" className={styles.dialog}>
        <div className={styles.inner}>
          <div className={styles.top}>
            <h2 className="title-1">Size guide</h2>
            <button type="button" className={iconButton.iconButton} aria-label="Close size guide" onClick={() => setOpen(false)}>
              <CloseIcon />
            </button>
          </div>
          <p className="body-sm">{SIZE_GUIDE_INTRO}</p>
          <SizeTable />
          <p className={`body-sm ${styles.muted}`}>{SIZE_GUIDE_LABEL}</p>
        </div>
      </Overlay>
    </>
  );
}
