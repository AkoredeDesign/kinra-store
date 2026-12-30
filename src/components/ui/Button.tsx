import Link from "next/link";
import type { ComponentProps, MouseEvent, ReactNode } from "react";
import styles from "./Button.module.css";
import { BagIcon, UpRightIcon } from "./icons";

interface Look {
  /** "light" on white and cream, "dark" on black, "glass" only over a photo with a dark scrim, "solid" for the main action. */
  variant?: "light" | "dark" | "glass" | "solid";
  icon?: "arrow" | "bag";
  children: ReactNode;
}

type LinkProps = Omit<ComponentProps<typeof Link>, "className" | "children">;
type NativeProps = Omit<ComponentProps<"button">, "className" | "children" | "disabled"> & {
  href?: undefined;
  /** Shown and announced as disabled, but still a stop for the keyboard. */
  disabled?: boolean;
};

const look = (variant: Look["variant"] = "light") => `${styles.button} ${styles[variant]}`;

function Content({ icon = "arrow", children }: Look) {
  return (
    <>
      <span>{children}</span>
      <span className={styles.circle} aria-hidden="true">
        {icon === "bag" ? (
          <BagIcon />
        ) : (
          // The second waits outside the circle and takes the place of the first on hover.
          [0, 1].map((i) => (
            <span key={i} className={styles.arrow}>
              <UpRightIcon />
            </span>
          ))
        )}
      </span>
    </>
  );
}

const refuse = (event: MouseEvent) => event.preventDefault();

/** Every link and button that looks like a button. With `href` it is a link. */
export function Button({ variant, icon, children, ...props }: Look & (LinkProps | NativeProps)) {
  const content = <Content icon={icon}>{children}</Content>;
  if (props.href !== undefined) {
    return (
      <Link {...props} className={look(variant)}>
        {content}
      </Link>
    );
  }
  const { disabled, onClick, ...rest } = props;
  return (
    <button type="button" {...rest} className={look(variant)} aria-disabled={disabled || undefined} onClick={disabled ? refuse : onClick}>
      {content}
    </button>
  );
}

/** Only the look, for inside a larger link, which it follows on hover. */
export function ButtonFace({ variant, icon, children }: Look) {
  return (
    <span className={look(variant)}>
      <Content icon={icon}>{children}</Content>
    </span>
  );
}
