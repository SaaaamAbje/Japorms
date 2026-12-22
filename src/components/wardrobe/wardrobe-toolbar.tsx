import { LayoutGrid, List, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { GROUPS, inGroup, SORTS, type GroupName, type SortKey } from "@/lib/wardrobe";
import { cn } from "@/lib/utils";
import { CATEGORIES, COLORS } from "@/types";

export interface Filters { group: GroupName | ""; query: string; category: string; color: string; sort: SortKey; view: "grid" | "list" }

export function WardrobeToolbar({ filters, onChange }: { filters: Filters; onChange: (patch: Partial<Filters>) => void }) {
  const categories = CATEGORIES.filter((c) => !filters.group || inGroup(c, filters.group));
  return (
    <div className="mb-6 space-y-3">
      <div className="grid grid-cols-2 gap-2 md:grid-cols-[repeat(3,1fr)_auto] xl:grid-cols-[1fr_11rem_11rem_13rem_auto]">
        <span className="relative col-span-2 md:col-span-4 xl:col-span-1">
          <Search aria-hidden className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input type="search" aria-label="Filter items" placeholder="Filter by name, brand or color" value={filters.query} onChange={(e) => onChange({ query: e.target.value })} className="pl-9" />
        </span>
        <NativeSelect aria-label="Filter by category" value={filters.category} onChange={(e) => onChange({ category: e.target.value })}>
          <option value="">All categories</option>
          {categories.map((c) => <option key={c}>{c}</option>)}
        </NativeSelect>
        <NativeSelect aria-label="Filter by color" value={filters.color} onChange={(e) => onChange({ color: e.target.value })}>
          <option value="">All colors</option>
          {Object.keys(COLORS).map((c) => <option key={c}>{c}</option>)}
        </NativeSelect>
        <NativeSelect aria-label="Sort items" value={filters.sort} onChange={(e) => onChange({ sort: e.target.value as SortKey })}>
          {Object.entries(SORTS).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
        </NativeSelect>
        <div className="col-span-2 flex justify-end gap-1 md:col-span-1" role="group" aria-label="View">
          {([["grid", LayoutGrid], ["list", List]] as const).map(([view, Icon]) => (
            <Button key={view} size="icon" variant="outline" aria-label={`${view} view`} aria-pressed={filters.view === view} className={cn(filters.view === view && "bg-accent")} onClick={() => onChange({ view })}>
              <Icon />
            </Button>
          ))}
        </div>
      </div>
    </div>
  );
}

export function GroupTabs({ group, onChange }: { group: Filters["group"]; onChange: (group: Filters["group"]) => void }) {
  return (
    <div className="-mx-4 mb-4 flex gap-1 overflow-x-auto px-4 py-1 md:mx-0 md:flex-wrap md:px-0" role="group" aria-label="Wardrobe sections">
      {(["", ...Object.keys(GROUPS)] as Filters["group"][]).map((g) => (
        <Button key={g || "all"} size="sm" variant={group === g ? "default" : "outline"} aria-pressed={group === g} onClick={() => onChange(g)}>
          {g || "All"}
        </Button>
      ))}
    </div>
  );
}
