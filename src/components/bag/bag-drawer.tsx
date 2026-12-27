"use client";

import { Button } from "@/components/ui/button";
import iconButton from "@/components/ui/icon-button.module.css";
import { CloseIcon } from "@/components/ui/icons";
import { Overlay } from "@/components/ui/overlay";
import { BagEmpty } from "./bag-empty";
import styles from "./bag-drawer.module.css";
import { useBag } from "./bag-provider";

export function BagDrawer() {
  const { isOpen, close } = useBag();
  return (
    <Overlay open={isOpen} onClose={close} label="Your bag" className={styles.drawer}>
      <div className={styles.inner}>
        <div className={styles.top}>
          <h2 className="title-1">Your bag</h2>
          <button type="button" className={iconButton.iconButton} aria-label="Close bag" onClick={close}>
            <CloseIcon />
          </button>
        </div>
        <BagEmpty action={<Button onClick={close}>Continue shopping</Button>} />
      </div>
    </Overlay>
  );
}
