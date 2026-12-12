import { useCallback, useDeferredValue, useMemo, useState } from "react";

import type { Channel, ChannelFilters } from "@/app/types/channel";
import { filterChannels } from "@/app/utils/channel-filters";
import { DEFAULT_FILTERS } from "@/app/utils/constants";

/**
 * La lista filtrada usa un valor diferido
 * para que el select responda al instante y la lista se recalcule en segundo plano.
 */
export const useChannelFilters = (channels: readonly Channel[]) => {
  const [filters, setFilters] = useState<ChannelFilters>(DEFAULT_FILTERS);
  const deferredFilters = useDeferredValue(filters);

  const filteredChannels = useMemo(
    () => filterChannels(channels, deferredFilters),
    [channels, deferredFilters],
  );

  const updateFilters = useCallback((changes: Partial<ChannelFilters>) => {
    setFilters((current) => ({ ...current, ...changes }));
  }, []);

  const resetFilters = useCallback(() => setFilters(DEFAULT_FILTERS), []);

  return {
    filters,
    filteredChannels,
    isFiltering: filters !== deferredFilters,
    updateFilters,
    resetFilters,
  };
};
