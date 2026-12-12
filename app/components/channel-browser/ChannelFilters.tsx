import { LayoutGrid, MapPin } from "lucide-react";

import { FilterSelect, type FilterSelectOption } from "@/app/components/channel-browser/FilterSelect";
import type { ChannelCategory, ChannelFilters as Filters, CountryOption } from "@/app/types/channel";
import { CATEGORY_LABELS, CATEGORY_ORDER } from "@/app/utils/constants";
import { formatCount } from "@/app/utils/text";

interface ChannelFiltersProps {
  filters: Filters;
  countries: readonly CountryOption[];
  onChange: (changes: Partial<Filters>) => void;
}

const CATEGORY_OPTIONS: readonly FilterSelectOption[] = CATEGORY_ORDER.map((category) => ({
  value: category,
  label: CATEGORY_LABELS[category],
}));

const isChannelCategory = (value: string): value is ChannelCategory => value in CATEGORY_LABELS;

export const ChannelFilters = ({ filters, countries, onChange }: ChannelFiltersProps) => {
  const countryOptions = countries.map((country) => ({
    value: country.code,
    label: `${country.name} (${formatCount(country.channelCount)})`,
  }));

  return (
    <div className="grid grid-cols-2 gap-2">
      <FilterSelect
        id="channel-country"
        label="País"
        icon={MapPin}
        value={filters.countryCode ?? ""}
        allOptionLabel="Todos los países"
        options={countryOptions}
        onChange={(value) => onChange({ countryCode: value || null })}
      />
      <FilterSelect
        id="channel-category"
        label="Categoría"
        icon={LayoutGrid}
        value={filters.category ?? ""}
        allOptionLabel="Categorías"
        options={CATEGORY_OPTIONS}
        onChange={(value) => onChange({ category: isChannelCategory(value) ? value : null })}
      />
    </div>
  );
};
