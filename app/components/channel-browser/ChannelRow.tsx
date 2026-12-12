import { memo } from "react";

import { ChannelLogo } from "@/app/components/channel-browser/ChannelLogo";
import type { Channel } from "@/app/types/channel";
import { CATEGORY_LABELS } from "@/app/utils/constants";
import { getQualityLabel } from "@/app/utils/text";

interface ChannelRowProps {
  channel: Channel;
  isSelected: boolean;
  onSelect: (channelKey: string) => void;
}

const ChannelRowComponent = ({ channel, isSelected, onSelect }: ChannelRowProps) => {
  const qualityLabel = getQualityLabel(channel.resolution);

  return (
    <button
      type="button"
      onClick={() => onSelect(channel.key)}
      aria-current={isSelected ? "true" : undefined}
      className={`relative flex h-full w-full cursor-pointer items-center gap-3 rounded-lg pl-3 pr-2.5 text-left transition-colors duration-150 ${
        isSelected ? "bg-surface-raised" : "hover:bg-surface-raised/70"
      }`}
    >
      {isSelected && (
        <span
          aria-hidden
          className="absolute inset-y-1.5 left-0 w-1 rounded-full bg-linear-to-b from-primary to-secondary"
        />
      )}
      <ChannelLogo logoUrl={channel.logoUrl} name={channel.name} size="xs" />
      <span className="min-w-0 flex-1">
        <span
          title={channel.name}
          className={`block truncate text-sm ${isSelected ? "font-semibold text-foreground" : "font-medium text-foreground/90"}`}
        >
          {channel.name}
        </span>
        <span className="mt-0.5 flex items-center gap-1.5 text-xs text-muted">
          {isSelected ? (
            <>
              <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-danger motion-safe:animate-pulse" />
              <span className="font-medium text-foreground">Viendo</span>
            </>
          ) : (
            <span className="truncate">
              {channel.countryName} · {CATEGORY_LABELS[channel.category]}
            </span>
          )}
        </span>
      </span>
      {qualityLabel && (
        <span
          title={channel.resolution ?? undefined}
          className="shrink-0 rounded px-1.5 py-0.5 font-mono text-xs font-semibold text-muted ring-1 ring-border"
        >
          {qualityLabel}
        </span>
      )}
    </button>
  );
};

// Memo: al cambiar de canal solo se repintan las dos filas afectadas.
export const ChannelRow = memo(ChannelRowComponent);
