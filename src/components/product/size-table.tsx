import { sizeGuide, toInches } from "@/data/size-guide";
import { filterLabels } from "@/lib/filters";
import styles from "./size-table.module.css";

const COLUMNS = [
  ["Bust", "bust"],
  ["Waist", "waist"],
  ["Hips", "hips"],
] as const;

/** In the dialog of the product page and on /size-guide. */
export function SizeTable() {
  return (
    <table className={styles.table}>
      <thead>
        <tr>
          <th scope="col">Size</th>
          {COLUMNS.map(([label]) => (
            <th key={label} scope="col">
              {label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {sizeGuide.map((row) => (
          <tr key={row.size}>
            <th scope="row">{filterLabels.size[row.size]}</th>
            {COLUMNS.map(([label, part]) => {
              const [from, to] = row[part];
              return (
                <td key={label}>
                  <span className={styles.value}>
                    {from}–{to} cm
                  </span>{" "}
                  <span className={`${styles.value} ${styles.muted}`}>
                    {toInches(from)}–{toInches(to)} in
                  </span>
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
