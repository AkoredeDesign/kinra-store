"use client";

import { useRouter } from "next/navigation";
import { startTransition, useCallback, useOptimistic, useState } from "react";
import { Button } from "@/components/ui/Button";
import iconButton from "@/components/ui/icon-button.module.css";
import { CloseIcon } from "@/components/ui/icons";
import { Overlay } from "@/components/ui/overlay";
import { filterGroups, filterLabels, filtersHref, groupLabels, pieces, withoutFilters, type Filters } from "@/lib/filters";
import styles from "./filter-bar.module.css";
import { FilterOptions, type Group, type Offered } from "./filter-options";
import { FilterPopover } from "./filter-popover";
import { COUNT_ID, focusCount } from "./focus-count";

interface FilterBarProps {
  path: string;
  /** What the server read from the address. */
  filters: Filters;
  options: Offered;
  /** How many pieces the server found. */
  count: number;
}

const GROUPS: Group[] = [...filterGroups, "sort"];

/** Popovers from 900px, a bottom sheet below. Every change goes to the address, and the server filters. */
export function FilterBar({ path, filters: applied, options, count }: FilterBarProps) {
  const router = useRouter();
  // The controls answer at once; the grid follows when the server has.
  const [filters, setOptimistic] = useOptimistic(applied);
  const [openGroup, setOpenGroup] = useState<Group | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);

  function apply(next: Filters) {
    startTransition(() => {
      setOptimistic(next);
      router.replace(filtersHref(path, next), { scroll: false });
    });
  }

  const setGroupOpen = useCallback((group: Group, open: boolean) => {
    // Closing one must not close another that has just opened.
    setOpenGroup((current) => (open ? group : current === group ? null : current));
  }, []);

  const chips = filterGroups.flatMap((group) =>
    (filters[group] as string[]).map((value) => ({
      key: `${group}-${value}`,
      label: group === "size" ? `Size ${(filterLabels.size as Record<string, string>)[value]}` : (filterLabels[group] as Record<string, string>)[value]!,
      without: { ...filters, [group]: (filters[group] as string[]).filter((v) => v !== value) } as Filters,
    })),
  );

  const popover = (group: Group) => (
    <GroupPopover
      key={group}
      group={group}
      open={openGroup === group}
      setOpen={setGroupOpen}
      filters={filters}
      options={options}
      apply={apply}
    />
  );

  return (
    <div className={styles.wrapper}>
      <div className={styles.bar} role="group" aria-label="Filter and sort">
        <div className={styles.popovers}>{filterGroups.map(popover)}</div>
        <div className={styles.sheetButton}>
          <button
            type="button"
            className={styles.filters}
            aria-haspopup="dialog"
            onClick={(event) => {
              // Safari does not focus a clicked button, and focus returns to it.
              event.currentTarget.focus();
              setSheetOpen(true);
            }}
          >
            Filters{chips.length > 0 && ` (${chips.length})`}
          </button>
        </div>
        <p id={COUNT_ID} role="status" tabIndex={-1} className={styles.count}>
          {pieces(count)}
        </p>
        <div className={styles.popovers}>{popover("sort")}</div>
      </div>

      {chips.length > 0 && (
        <div className={styles.active}>
          <ul className={styles.chips} aria-label="Active filters">
            {chips.map((chip) => (
              <li key={chip.key}>
                <button
                  type="button"
                  className={styles.chip}
                  aria-label={`Remove ${chip.label}`}
                  onClick={() => {
                    focusCount();
                    apply(chip.without);
                  }}
                >
                  {chip.label}
                  <CloseIcon />
                </button>
              </li>
            ))}
          </ul>
          <button
            type="button"
            className={styles.clear}
            onClick={() => {
              focusCount();
              apply(withoutFilters(filters));
            }}
          >
            Clear all
          </button>
        </div>
      )}

      <Overlay open={sheetOpen} onClose={() => setSheetOpen(false)} label="Filters" className={styles.sheet}>
        <div className={styles.inner}>
          <div className={styles.top}>
            <h2 className="title-1">Filters</h2>
            <button type="button" className={iconButton.iconButton} aria-label="Close filters" onClick={() => setSheetOpen(false)}>
              <CloseIcon />
            </button>
          </div>
          <div className={styles.groups}>
            {GROUPS.map((group) => (
              <FilterOptions key={group} group={group} offered={options} filters={filters} onChange={apply} />
            ))}
          </div>
          <div className={styles.bottom}>
            <Button variant="solid" onClick={() => setSheetOpen(false)}>
              Show {pieces(count)}
            </Button>
          </div>
        </div>
      </Overlay>
    </div>
  );
}

interface GroupPopoverProps {
  group: Group;
  open: boolean;
  setOpen: (group: Group, open: boolean) => void;
  filters: Filters;
  options: Offered;
  apply: (filters: Filters) => void;
}

function GroupPopover({ group, open, setOpen, filters, options, apply }: GroupPopoverProps) {
  const onOpenChange = useCallback((next: boolean) => setOpen(group, next), [group, setOpen]);
  const label =
    group === "sort"
      ? `Sort: ${filterLabels.sort[filters.sort]}`
      : `${groupLabels[group]}${filters[group].length ? ` (${filters[group].length})` : ""}`;
  return (
    <FilterPopover label={label} open={open} onOpenChange={onOpenChange} alignEnd={group === "sort"}>
      <FilterOptions group={group} offered={options} filters={filters} onChange={apply} hideLegend />
    </FilterPopover>
  );
}
