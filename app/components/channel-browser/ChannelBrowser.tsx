"use client";

import { useMemo, useState } from "react";

import { AppHeader } from "@/app/components/channel-browser/AppHeader";
import { ChannelSidebar } from "@/app/components/channel-browser/ChannelSidebar";
import { LivePlayer } from "@/app/components/channel-browser/LivePlayer";
import { RelatedChannels } from "@/app/components/channel-browser/RelatedChannels";
import { useChannelFilters } from "@/app/hooks/useChannelFilters";
import { useChannelPagination } from "@/app/hooks/useChannelPagination";
import type { Channel, ChannelFilters, CountryOption } from "@/app/types/channel";
import { getAdjacentChannel, getRelatedChannels } from "@/app/utils/channel-filters";
import { MOVIES_GROUP_CODE, RELATED_CHANNELS_LIMIT } from "@/app/utils/constants";

interface ChannelBrowserProps {
  channels: Channel[];
  countries: CountryOption[];
}

export const ChannelBrowser = ({ channels, countries }: ChannelBrowserProps) => {
  const { filters, filteredChannels, isFiltering, updateFilters, resetFilters } = useChannelFilters(channels);
  const { currentPage, pageCount, pageChannels, setPageIndex, resetPage, showChannelPage } =
    useChannelPagination(filteredChannels);
  const [selectedKey, setSelectedKey] = useState<string | null>(channels[0]?.key ?? null);

  const channelsByKey = useMemo(
    () => new Map(channels.map((channel) => [channel.key, channel])),
    [channels],
  );
  const selectedChannel = selectedKey ? (channelsByKey.get(selectedKey) ?? null) : null;

  const relatedChannels = useMemo(
    () => (selectedChannel ? getRelatedChannels(channels, selectedChannel, RELATED_CHANNELS_LIMIT) : []),
    [channels, selectedChannel],
  );

  const handleStepChannel = (direction: 1 | -1) => {
    const adjacentChannel = getAdjacentChannel(filteredChannels, selectedKey, direction);
    if (!adjacentChannel) return;
    setSelectedKey(adjacentChannel.key);
    showChannelPage(adjacentChannel.key);
  };

  const handleFiltersChange = (changes: Partial<ChannelFilters>) => {
    updateFilters(changes);
    resetPage();
  };

  const handleResetFilters = () => {
    resetFilters();
    resetPage();
  };

  return (
    <div className="flex min-h-dvh flex-col lg:h-dvh">
      <AppHeader totalChannels={channels.length} countryCount={countries.filter((country) => country.code !== MOVIES_GROUP_CODE).length} />

      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <ChannelSidebar
          filters={filters}
          countries={countries}
          totalChannels={filteredChannels.length}
          pageChannels={pageChannels}
          currentPage={currentPage}
          pageCount={pageCount}
          selectedKey={selectedKey}
          isFiltering={isFiltering}
          onFiltersChange={handleFiltersChange}
          onResetFilters={handleResetFilters}
          onPageChange={setPageIndex}
          onSelectChannel={setSelectedKey}
        />

        <main className="thin-scrollbar order-1 flex min-h-0 min-w-0 flex-1 flex-col lg:order-2 lg:overflow-y-auto">
          {selectedChannel ? (
            <>
              <LivePlayer
                channel={selectedChannel}
                onPrevious={() => handleStepChannel(-1)}
                onNext={() => handleStepChannel(1)}
              />
              <div className="p-4 lg:p-6">
                <RelatedChannels
                  countryName={selectedChannel.countryName}
                  channels={relatedChannels}
                  onSelect={setSelectedKey}
                />
              </div>
            </>
          ) : (
            <p className="m-auto text-muted">No hay canales disponibles en el catálogo.</p>
          )}
        </main>
      </div>
    </div>
  );
};
