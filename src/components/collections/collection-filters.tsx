"use client";

import { Search, X } from "lucide-react";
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
import { RefCard } from "@/components/ui/ref-card";
import { Button } from "@/components/ui/button";

interface CollectionFiltersBarProps {
  filters: CollectionFilters;
  addresses: Address[];
  onChange: (filters: CollectionFilters) => void;
}

export function CollectionFiltersBar({
  filters,
  addresses,
  onChange,
}: CollectionFiltersBarProps) {
  const { t } = useI18n();
  const types = getAllCollectionTypes();
  const hasActiveFilters = hasActiveCollectionFilters(filters);

  return (
    <RefCard className="space-y-3 p-4">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder={t.filters.search}
          value={filters.search ?? ""}
          onChange={(e) => onChange({ ...filters, search: e.target.value || undefined })}
          className="rounded-xl border-outline-variant bg-surface-container-low pl-10"
        />
      </div>

      <div className="grid grid-cols-2 gap-2">
        <Select
          value={filters.addressId ?? "all"}
          onValueChange={(v) =>
            onChange({ ...filters, addressId: v === "all" ? undefined : v })
          }
        >
          <SelectTrigger className="rounded-xl border-outline-variant bg-surface">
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
            onChange({ ...filters, type: v === "all" ? undefined : (v as CollectionFilters["type"]) })
          }
        >
          <SelectTrigger className="rounded-xl border-outline-variant bg-surface">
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
      </div>

      {hasActiveFilters && (
        <Button
          variant="outline"
          size="sm"
          className="w-full rounded-xl"
          onClick={() => onChange({})}
        >
          <X className="h-4 w-4" />
          {t.filters.clear}
        </Button>
      )}
    </RefCard>
  );
}