import { ChevronDown, type LucideIcon } from "lucide-react";

import { ICON_STROKE_WIDTH } from "@/app/utils/category-icons";

export interface FilterSelectOption {
  value: string;
  label: string;
}

interface FilterSelectProps {
  id: string;
  label: string;
  icon: LucideIcon;
  value: string;
  allOptionLabel: string;
  options: readonly FilterSelectOption[];
  onChange: (value: string) => void;
}

/** Select nativo: accesible por teclado y con el picker del sistema en móvil. */
export const FilterSelect = ({
  id,
  label,
  icon: Icon,
  value,
  allOptionLabel,
  options,
  onChange,
}: FilterSelectProps) => {
  const isActive = value !== "";

  return (
    <div className="relative min-w-0">
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <Icon
        aria-hidden
        strokeWidth={ICON_STROKE_WIDTH}
        className={`pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 ${
          isActive ? "text-primary-text" : "text-muted"
        }`}
      />
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`h-10 w-full cursor-pointer appearance-none truncate rounded-lg bg-background pl-9 pr-8 text-base ring-1 transition-colors duration-150 hover:bg-surface-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-text sm:text-sm ${
          isActive ? "text-foreground ring-primary/60" : "text-muted ring-border"
        }`}
      >
        <option value="">{allOptionLabel}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDown
        aria-hidden
        strokeWidth={ICON_STROKE_WIDTH}
        className="pointer-events-none absolute right-2.5 top-1/2 size-4 -translate-y-1/2 text-muted"
      />
    </div>
  );
};
