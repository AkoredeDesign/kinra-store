"use client";

import { useEffect, useRef, type KeyboardEvent, type MouseEvent, type ReactNode } from "react";
import { holdSmoothScroll } from "@/lib/smooth-scroll";

interface OverlayProps {
  open: boolean;
  onClose: () => void;
  /** Accessible name. */
  label: string;
  className?: string;
  /** Black surface: champagne focus ring. */
  dark?: boolean;
  /** The content must fill the whole box: a click on the box itself closes it. */
  children: ReactNode;
}

const FOCUSABLE = "a[href], button:not([disabled]), input:not([disabled])";

/**
 * A modal <dialog>. The browser makes the page behind it inert, closes it on
 * Esc and returns focus to the element that had it; globals.css locks
 * scrolling. Focus starts on [data-autofocus], or else on the first control.
 */
export function Overlay({ open, onClose, label, className, dark, children }: OverlayProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog || open === dialog.open) return;
    if (open) {
      dialog.showModal();
      dialog.querySelector<HTMLElement>("[data-autofocus]")?.focus();
    } else {
      dialog.close();
    }
  }, [open]);

  useEffect(() => (open ? holdSmoothScroll() : undefined), [open]);

  // A modal dialog still lets Tab leave for the browser's own controls.
  function keepFocusInside(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.key !== "Tab") return;
    const controls = event.currentTarget.querySelectorAll<HTMLElement>(FOCUSABLE);
    const first = controls[0];
    const last = controls[controls.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last?.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first?.focus();
    }
  }

  function closeOnBackdrop(event: MouseEvent<HTMLDialogElement>) {
    if (event.target === event.currentTarget) onClose();
  }

  return (
    <dialog
      ref={ref}
      aria-label={label}
      className={className}
      data-surface={dark ? "dark" : undefined}
      onClose={onClose}
      onKeyDown={keepFocusInside}
      onClick={closeOnBackdrop}
    >
      {children}
    </dialog>
  );
}
