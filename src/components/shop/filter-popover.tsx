"use client";

import { useEffect, useId, useRef, type FocusEvent, type KeyboardEvent, type ReactNode } from "react";
import { ChevronIcon } from "@/components/ui/icons";
import styles from "./filter-popover.module.css";

interface FilterPopoverProps {
  label: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Opens towards the left. */
  alignEnd?: boolean;
  children: ReactNode;
}

/** A button with a panel under it. Esc closes it and returns focus; so does leaving it, without moving focus. */
export function FilterPopover({ label, open, onOpenChange, alignEnd, children }: FilterPopoverProps) {
  const id = useId();
  const wrapper = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    function closeOutside(event: PointerEvent) {
      if (!wrapper.current?.contains(event.target as Node)) onOpenChange(false);
    }
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, [open, onOpenChange]);

  function onKeyDown(event: KeyboardEvent) {
    if (event.key !== "Escape" || !open) return;
    onOpenChange(false);
    button.current?.focus();
  }

  function onBlur(event: FocusEvent) {
    // No related target: a click on plain text inside the panel, or another window.
    if (event.relatedTarget && !wrapper.current?.contains(event.relatedTarget)) onOpenChange(false);
  }

  return (
    <div ref={wrapper} className={styles.wrapper} onKeyDown={onKeyDown} onBlur={onBlur}>
      <button
        ref={button}
        type="button"
        className={styles.button}
        aria-expanded={open}
        aria-controls={id}
        onClick={() => onOpenChange(!open)}
      >
        {label}
        <ChevronIcon />
      </button>
      <div id={id} className={`${styles.panel} ${alignEnd ? styles.end : ""}`} hidden={!open}>
        {children}
      </div>
    </div>
  );
}
