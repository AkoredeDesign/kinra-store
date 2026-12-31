import Link from "next/link";
import { filterLabels } from "@/lib/filters";
import { collectionLinks, type NavLink } from "@/lib/navigation";
import styles from "./search-suggestions.module.css";

const groups: { label: string; links: NavLink[] }[] = [
  {
    label: "Activities",
    links: Object.entries(filterLabels.activity).map(([activity, label]) => ({ label, href: `/collections?activity=${activity}` })),
  },
  { label: "Collections", links: collectionLinks },
];

/** Where to go without a search: the four activities and the four collections. */
export function SearchSuggestions({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <div className={styles.groups}>
      {groups.map(({ label, links }) => (
        <div key={label} className={styles.group}>
          <p className={`label ${styles.label}`}>{label}</p>
          <ul className={styles.chips} aria-label={label}>
            {links.map(({ label: name, href }) => (
              <li key={href}>
                <Link href={href} prefetch={false} className={styles.chip} onClick={onNavigate}>
                  {name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
