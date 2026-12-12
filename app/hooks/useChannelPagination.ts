import { useCallback, useState } from "react";

import type { Channel } from "@/app/types/channel";
import { CHANNELS_PER_PAGE } from "@/app/utils/constants";
import { clampPage, getPageCount, getPageOfIndex } from "@/app/utils/pagination";

export const useChannelPagination = (channels: readonly Channel[]) => {
  const [pageIndex, setPageIndex] = useState(0);

  const pageCount = getPageCount(channels.length, CHANNELS_PER_PAGE);
  // Si un filtro deja menos páginas, se ajusta sin esperar a otro render.
  const currentPage = clampPage(pageIndex, pageCount);
  const pageStart = currentPage * CHANNELS_PER_PAGE;
  const pageChannels = channels.slice(pageStart, pageStart + CHANNELS_PER_PAGE);

  const resetPage = useCallback(() => setPageIndex(0), []);

  /** Muestra la página donde está el canal (al usar Anterior/Siguiente del reproductor). */
  const showChannelPage = useCallback(
    (channelKey: string) => {
      const channelIndex = channels.findIndex((channel) => channel.key === channelKey);
      if (channelIndex >= 0) setPageIndex(getPageOfIndex(channelIndex, CHANNELS_PER_PAGE));
    },
    [channels],
  );

  return {
    currentPage,
    pageCount,
    pageChannels,
    setPageIndex,
    resetPage,
    showChannelPage,
  };
};
