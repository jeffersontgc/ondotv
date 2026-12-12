import { X } from "lucide-react";

import type { ChannelFilters, CountryOption } from "@/app/types/channel";
import { ICON_STROKE_WIDTH } from "@/app/utils/category-icons";
import { CATEGORY_LABELS } from "@/app/utils/constants";

interface ActiveFilterChipsProps {
  filters: ChannelFilters;
  countries: readonly CountryOption[];
  onChange: (changes: Partial<ChannelFilters>) => void;
  onReset: () => void;
}

interface FilterChip {
  id: string;
  label: string;
  clearChanges: Partial<ChannelFilters>;
}

const buildFilterChips = (filters: ChannelFilters, countries: readonly CountryOption[]): FilterChip[] => {
  const chips: FilterChip[] = [];
  if (filters.countryCode) {
    const country = countries.find((option) => option.code === filters.countryCode);
    chips.push({ id: "country", label: country?.name ?? filters.countryCode, clearChanges: { countryCode: null } });
  }
  if (filters.category) {
    chips.push({ id: "category", label: CATEGORY_LABELS[filters.category], clearChanges: { category: null } });
  }
  if (filters.isAlwaysOnOnly) chips.push({ id: "always-on", label: "24/7", clearChanges: { isAlwaysOnOnly: false } });
  return chips;
};

export const ActiveFilterChips = ({ filters, countries, onChange, onReset }: ActiveFilterChipsProps) => {
  const chips = buildFilterChips(filters, countries);
  if (chips.length === 0) return null;

  return (
    <ul aria-label="Filtros activos" className="flex flex-wrap gap-1.5">
      {chips.map((chip) => (
        <li key={chip.id}>
          <button
            type="button"
            onClick={() => onChange(chip.clearChanges)}
            aria-label={`Quitar filtro ${chip.label}`}
            className="inline-flex h-7 max-w-44 cursor-pointer items-center gap-1 rounded-full bg-primary/15 pl-2.5 pr-1.5 text-xs font-medium text-primary-text ring-1 ring-primary/30 transition-colors duration-150 hover:bg-primary/25"
          >
            <span className="truncate">{chip.label}</span>
            <X aria-hidden strokeWidth={ICON_STROKE_WIDTH} className="size-3.5 shrink-0" />
          </button>
        </li>
      ))}
      <li>
        <button
          type="button"
          onClick={onReset}
          className="h-7 cursor-pointer rounded-full px-2 text-xs font-medium text-muted transition-colors duration-150 hover:text-foreground"
        >
          Limpiar todo
        </button>
      </li>
    </ul>
  );
};
