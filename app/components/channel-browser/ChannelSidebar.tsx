import { LoaderCircle, SearchX } from "lucide-react";

import { ActiveFilterChips } from "@/app/components/channel-browser/ActiveFilterChips";
import { ChannelFilters } from "@/app/components/channel-browser/ChannelFilters";
import { ChannelList } from "@/app/components/channel-browser/ChannelList";
import { Pagination } from "@/app/components/channel-browser/Pagination";
import { ToggleSwitch } from "@/app/components/channel-browser/ToggleSwitch";
import type { Channel, ChannelFilters as Filters, CountryOption } from "@/app/types/channel";
import { ICON_STROKE_WIDTH } from "@/app/utils/category-icons";
import { formatCount } from "@/app/utils/text";

interface ChannelSidebarProps {
  filters: Filters;
  countries: readonly CountryOption[];
  totalChannels: number;
  pageChannels: readonly Channel[];
  currentPage: number;
  pageCount: number;
  selectedKey: string | null;
  isFiltering: boolean;
  onFiltersChange: (changes: Partial<Filters>) => void;
  onResetFilters: () => void;
  onPageChange: (pageIndex: number) => void;
  onSelectChannel: (channelKey: string) => void;
}

export const ChannelSidebar = ({
  filters,
  countries,
  totalChannels,
  pageChannels,
  currentPage,
  pageCount,
  selectedKey,
  isFiltering,
  onFiltersChange,
  onResetFilters,
  onPageChange,
  onSelectChannel,
}: ChannelSidebarProps) => (
  <aside
    aria-label="Explorar canales"
    className="order-2 flex flex-col border-t border-border bg-surface lg:order-1 lg:min-h-0 lg:w-[360px] lg:shrink-0 lg:overflow-hidden lg:border-r lg:border-t-0"
  >
    <div className="flex shrink-0 flex-col gap-3 border-b border-border p-4">
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-base font-semibold tracking-tight">
          Canales
          <span
            aria-live="polite"
            className="rounded-full bg-surface-raised px-2 py-0.5 font-mono text-xs font-medium text-muted ring-1 ring-border"
          >
            {formatCount(totalChannels)}
          </span>
          {isFiltering && (
            <LoaderCircle
              aria-label="Filtrando"
              strokeWidth={ICON_STROKE_WIDTH}
              className="size-4 text-muted motion-safe:animate-spin"
            />
          )}
        </h2>
        <ToggleSwitch
          label="Solo 24/7"
          isChecked={filters.isAlwaysOnOnly}
          onChange={(isAlwaysOnOnly) => onFiltersChange({ isAlwaysOnOnly })}
        />
      </div>

      <ChannelFilters filters={filters} countries={countries} onChange={onFiltersChange} />
      <ActiveFilterChips
        filters={filters}
        countries={countries}
        onChange={onFiltersChange}
        onReset={onResetFilters}
      />
    </div>

    {totalChannels === 0 ? (
      <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 py-10 text-center">
        <span className="grid size-14 place-items-center rounded-2xl bg-surface-raised ring-1 ring-border">
          <SearchX aria-hidden strokeWidth={ICON_STROKE_WIDTH} className="size-7 text-muted" />
        </span>
        <p className="font-medium">Sin canales para estos filtros</p>
        <p className="text-sm text-muted">Prueba con otro país, otra categoría o una búsqueda más corta.</p>
        <button
          type="button"
          onClick={onResetFilters}
          className="mt-1 min-h-11 cursor-pointer rounded-xl bg-primary px-4 text-sm font-semibold text-white hover:bg-primary/90"
        >
          Ver todos los canales
        </button>
      </div>
    ) : (
      <div className="flex flex-col gap-3 px-2 pb-3 pt-2 lg:min-h-0 lg:flex-1">
        <ChannelList
          channels={pageChannels}
          selectedKey={selectedKey}
          isStale={isFiltering}
          onSelect={onSelectChannel}
        />
        <Pagination currentPage={currentPage} pageCount={pageCount} onPageChange={onPageChange} />
      </div>
    )}
  </aside>
);
