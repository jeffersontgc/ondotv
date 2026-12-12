import { ChannelLogo } from "@/app/components/channel-browser/ChannelLogo";
import type { Channel } from "@/app/types/channel";
import { CATEGORY_LABELS } from "@/app/utils/constants";

interface RelatedChannelsProps {
  countryName: string;
  channels: readonly Channel[];
  onSelect: (channelKey: string) => void;
}

export const RelatedChannels = ({ countryName, channels, onSelect }: RelatedChannelsProps) => {
  if (channels.length === 0) return null;

  return (
    <section aria-labelledby="related-channels-title" className="hidden lg:block">
      <h2 id="related-channels-title" className="mb-3 text-lg font-semibold tracking-tight">
        Más canales de {countryName}
      </h2>
      <ul className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {channels.map((channel) => (
          <li key={channel.key}>
            <button
              type="button"
              onClick={() => onSelect(channel.key)}
              className="flex w-full cursor-pointer items-center gap-3 rounded-2xl bg-surface p-3 text-left ring-1 ring-border transition-colors duration-150 hover:bg-surface-hover hover:ring-primary/40"
            >
              <ChannelLogo logoUrl={channel.logoUrl} name={channel.name} />
              <span className="min-w-0">
                <span className="block truncate text-sm font-medium" title={channel.name}>
                  {channel.name}
                </span>
                <span className="block truncate text-xs text-muted">{CATEGORY_LABELS[channel.category]}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
};
