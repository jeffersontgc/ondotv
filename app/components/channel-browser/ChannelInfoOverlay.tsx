import { Clock, Globe, MapPin } from "lucide-react";

import { ChannelLogo } from "@/app/components/channel-browser/ChannelLogo";
import { LiveBadge } from "@/app/components/channel-browser/LiveBadge";
import type { Channel } from "@/app/types/channel";
import { CATEGORY_ICONS, ICON_STROKE_WIDTH } from "@/app/utils/category-icons";
import { CATEGORY_LABELS } from "@/app/utils/constants";

interface ChannelInfoOverlayProps {
  channel: Channel;
  isLive: boolean;
}

const TAG_CLASS =
  "inline-flex items-center gap-1.5 rounded-md bg-white/10 px-2 py-0.5 text-xs font-medium text-white backdrop-blur-sm";
const WARNING_TAG_CLASS =
  "inline-flex items-center gap-1.5 rounded-md bg-warning/25 px-2 py-0.5 text-xs font-medium text-white backdrop-blur-sm";

/** Cabecera estilo Netflix: info del canal sobre un degradado en la parte superior del video. */
export const ChannelInfoOverlay = ({ channel, isLive }: ChannelInfoOverlayProps) => {
  const CategoryIcon = CATEGORY_ICONS[channel.category];

  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 bg-linear-to-b from-black/90 via-black/50 to-transparent px-4 pb-16 pt-4 sm:px-8 sm:pt-6">
      <div className="flex items-center gap-4">
        <ChannelLogo logoUrl={channel.logoUrl} name={channel.name} size="md" />
        <div className="min-w-0">
          {isLive && <LiveBadge className="mb-1.5" />}
          <h1
            title={channel.name}
            className="truncate text-2xl font-bold tracking-tight text-white drop-shadow-lg sm:text-4xl"
          >
            {channel.name}
          </h1>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        <span className={TAG_CLASS}>
          <MapPin aria-hidden strokeWidth={ICON_STROKE_WIDTH} className="size-3.5" />
          {channel.countryName}
        </span>
        <span className={TAG_CLASS}>
          <CategoryIcon aria-hidden strokeWidth={ICON_STROKE_WIDTH} className="size-3.5" />
          {CATEGORY_LABELS[channel.category]}
        </span>
        {channel.resolution && <span className={`${TAG_CLASS} font-mono`}>{channel.resolution}</span>}
        {!channel.isAlwaysOn && (
          <span className={WARNING_TAG_CLASS}>
            <Clock aria-hidden strokeWidth={ICON_STROKE_WIDTH} className="size-3.5" />
            No transmite 24/7
          </span>
        )}
        {channel.isGeoBlocked && (
          <span className={WARNING_TAG_CLASS}>
            <Globe aria-hidden strokeWidth={ICON_STROKE_WIDTH} className="size-3.5" />
            Bloqueo regional
          </span>
        )}
      </div>
    </div>
  );
};
