import Link from "next/link";
import iconButton from "@/components/ui/icon-button.module.css";
import { MinusIcon, PlusIcon } from "@/components/ui/icons";
import { MAX_QTY, type BagItem } from "@/lib/bag";
import { formatMoney } from "@/lib/bag-math";
import { filterLabels } from "@/lib/filters";
import { productHref } from "@/lib/product-href";
import styles from "./bag-line.module.css";
import type { ShownLine } from "./use-bag-lines";

export function variantLabel({ colour, size }: BagItem): string {
  return `${filterLabels.colour[colour]} / ${filterLabels.size[size]}`;
}

/** The front view of the colourway, 4:5. */
export function LinePhoto({ photo }: { photo?: string }) {
  if (!photo) return <span className={styles.photo} />;
  return (
    <picture className={styles.picture}>
      <source type="image/avif" srcSet={`${photo}.avif`} />
      <img className={styles.photo} src={`${photo}.webp`} width={480} height={600} alt="" loading="lazy" decoding="async" />
    </picture>
  );
}

interface BagLineRowProps {
  item: ShownLine;
  onQty: (qty: number) => void;
  onRemove: () => void;
  onNavigate?: () => void;
}

/** One line, in the drawer and on /cart. --line-photo sets the width of its photo. */
export function BagLineRow({ item: { line, name, price, photo, primary, leaving }, onQty, onRemove, onNavigate }: BagLineRowProps) {
  const variant = variantLabel(line);
  const full = `${name}, ${variant}`;
  return (
    <li className={styles.line} data-leaving={leaving} inert={leaving} aria-hidden={leaving || undefined}>
      <div className={styles.clip}>
        <div className={styles.row}>
          <LinePhoto photo={photo} />
          <div className={styles.details}>
            <p className={styles.nameRow}>
              <Link href={productHref(line.slug, line.colour, primary)} className={styles.name} onClick={onNavigate}>
                {name}
              </Link>
              <span>{formatMoney(price * line.qty)}</span>
            </p>
            <p className={`body-sm ${styles.muted}`}>{variant}</p>
            <div className={styles.controls}>
              <div className={styles.stepper} role="group" aria-label={`Quantity of ${full}`}>
                <button
                  type="button"
                  className={iconButton.iconButton}
                  aria-label="Decrease quantity"
                  aria-disabled={line.qty <= 1}
                  onClick={() => onQty(line.qty - 1)}
                >
                  <MinusIcon />
                </button>
                <span className={styles.qty}>{line.qty}</span>
                <button
                  type="button"
                  className={iconButton.iconButton}
                  aria-label="Increase quantity"
                  aria-disabled={line.qty >= MAX_QTY}
                  onClick={() => onQty(line.qty + 1)}
                >
                  <PlusIcon />
                </button>
              </div>
              <button type="button" className={styles.remove} aria-label={`Remove ${full}`} onClick={onRemove}>
                Remove
              </button>
            </div>
          </div>
        </div>
      </div>
    </li>
  );
}
