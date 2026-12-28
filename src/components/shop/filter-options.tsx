import { useId } from "react";
import { Swatch } from "@/components/product/swatch";
import type { Activity, Colour } from "@/data/types";
import { filterLabels, groupLabels, type FilterGroup, type Filters, type Sort } from "@/lib/filters";
import styles from "./filter-options.module.css";

export type Group = FilterGroup | "sort";
/** The activities and colours this collection has; every collection has every size. */
export interface Offered {
  activity: Activity[];
  colour: Colour[];
}

interface FilterOptionsProps {
  group: Group;
  offered: Offered;
  filters: Filters;
  onChange: (filters: Filters) => void;
  /** The popover's button already shows the name. */
  hideLegend?: boolean;
}

/** Checkboxes for a filter, radio buttons for the sort order. */
export function FilterOptions({ group, offered, filters, onChange, hideLegend }: FilterOptionsProps) {
  const name = useId();
  const labels: Record<string, string> = filterLabels[group];
  const values: string[] = group === "activity" || group === "colour" ? offered[group] : Object.keys(labels);
  const chosen: string[] = [filters[group]].flat();

  function change(value: string, checked: boolean) {
    if (group === "sort") return onChange({ ...filters, sort: value as Sort });
    // In the order of the labels, so that one choice always gives one address.
    const next = Object.keys(labels).filter((v) => (v === value ? checked : chosen.includes(v)));
    onChange({ ...filters, [group]: next });
  }

  return (
    <fieldset className={styles.group}>
      <legend className={hideLegend ? "visually-hidden" : `label ${styles.legend}`}>{groupLabels[group]}</legend>
      {values.map((value) => (
        <label key={value} className={styles.option}>
          <input
            type={group === "sort" ? "radio" : "checkbox"}
            name={name}
            value={value}
            checked={chosen.includes(value)}
            onChange={(event) => change(value, event.target.checked)}
            className={styles.input}
          />
          {group === "colour" && <Swatch colour={value as Colour} />}
          {labels[value]}
        </label>
      ))}
    </fieldset>
  );
}
