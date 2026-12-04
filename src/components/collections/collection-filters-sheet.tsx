"use client";

import { Search, SlidersHorizontal, X } from "lucide-react";
import { useI18n } from "@/hooks/use-i18n";
import { getAllCollectionTypes } from "@/lib/collection-types";
import { hasActiveCollectionFilters, type CollectionFilters } from "@/lib/collections";
import { getCollectionTypeLabel } from "@/lib/waste-type-labels";
import type { Address } from "@/types";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

interface CollectionFiltersSheetProps {
  filters: CollectionFilters;
  addresses: Address[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onChange: (filters: CollectionFilters) => void;
}

export function CollectionFiltersSheet({
  filters,
  addresses,
  open,
  onOpenChange,
  onChange,
}: CollectionFiltersSheetProps) {
  const { t } = useI18n();
  const types = getAllCollectionTypes();
  const hasActiveFilters = hasActiveCollectionFilters(filters);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className={cn(
          "fixed bottom-0 left-0 right-0 top-auto max-h-[85vh] w-full max-w-[480px] translate-x-0 translate-y-0 rounded-t-2xl rounded-b-none border-x-0 border-b-0 p-5 pb-8",
          "data-[state=closed]:slide-out-to-bottom data-[state=open]:slide-in-from-bottom"
        )}
      >
        <DialogHeader>
          <DialogTitle>{t.filters.panelTitle}</DialogTitle>
        </DialogHeader>
        <div className="space-y-3 pt-2">
          <Select
            value={filters.addressId ?? "all"}
            onValueChange={(v) =>
              onChange({ ...filters, addressId: v === "all" ? undefined : v })
            }
          >
            <SelectTrigger className="h-11 w-full rounded-xl border-outline-variant bg-surface">
              <SelectValue placeholder={t.filters.addressPlaceholder} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t.filters.allAddresses}</SelectItem>
              {addresses.map((a) => (
                <SelectItem key={a.id} value={a.id}>
                  {a.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={filters.type ?? "all"}
            onValueChange={(v) =>
              onChange({
                ...filters,
                type: v === "all" ? undefined : (v as CollectionFilters["type"]),
              })
            }
          >
            <SelectTrigger className="h-11 w-full rounded-xl border-outline-variant bg-surface">
              <SelectValue placeholder={t.filters.typePlaceholder} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t.filters.allTypes}</SelectItem>
              {types.map((typeItem) => (
                <SelectItem key={typeItem.type} value={typeItem.type}>
                  {getCollectionTypeLabel(typeItem.type, t)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {hasActiveFilters && (
            <Button
              variant="outline"
              className="w-full rounded-xl"
              onClick={() => onChange({ search: filters.search })}
            >
              <X className="h-4 w-4" />
              {t.filters.clear}
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

interface AgendaSearchBarProps {
  filters: CollectionFilters;
  onChange: (filters: CollectionFilters) => void;
  onOpenFilters: () => void;
  filterActive: boolean;
}

export function AgendaSearchBar({
  filters,
  onChange,
  onOpenFilters,
  filterActive,
}: AgendaSearchBarProps) {
  const { t } = useI18n();

  return (
    <div className="flex items-center gap-2">
      <div className="relative min-w-0 flex-1">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-on-surface-variant" />
        <Input
          placeholder={t.filters.search}
          value={filters.search ?? ""}
          onChange={(e) => onChange({ ...filters, search: e.target.value || undefined })}
          className="h-10 rounded-xl border-outline-variant bg-surface-container-low pl-9 text-sm"
        />
      </div>
      <button
        type="button"
        onClick={onOpenFilters}
        aria-label={t.home.openFilters}
        className={cn(
          "relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-outline-variant bg-surface-container-low",
          filterActive && "border-primary text-primary"
        )}
      >
        <SlidersHorizontal className="h-4 w-4" />
        {filterActive && (
          <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-primary" />
        )}
      </button>
    </div>
  );
}