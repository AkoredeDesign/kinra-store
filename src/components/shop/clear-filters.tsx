"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { filtersHref, withoutFilters, type Filters } from "@/lib/filters";
import { focusCount } from "./focus-count";

export function ClearFilters({ path, filters }: { path: string; filters: Filters }) {
  const router = useRouter();
  return (
    <Button
      onClick={() => {
        focusCount();
        router.replace(filtersHref(path, withoutFilters(filters)), { scroll: false });
      }}
    >
      Clear filters
    </Button>
  );
}
