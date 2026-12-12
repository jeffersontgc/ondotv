import { ChannelRow } from "@/app/components/channel-browser/ChannelRow";
import type { Channel } from "@/app/types/channel";

interface ChannelListProps {
  channels: readonly Channel[];
  selectedKey: string | null;
  isStale: boolean;
  onSelect: (channelKey: string) => void;
}

/**
 * Una página de canales. En escritorio la lista reparte el alto disponible en 10 filas
 * iguales (grid-rows-10), así nunca genera scroll ni salta al cambiar de página.
 */
export const ChannelList = ({ channels, selectedKey, isStale, onSelect }: ChannelListProps) => (
  <ul
    aria-label="Canales"
    className={`grid auto-rows-[52px] gap-0.5 overflow-hidden transition-opacity duration-150 lg:min-h-0 lg:flex-1 lg:grid-rows-10 lg:auto-rows-auto ${
      isStale ? "opacity-60" : "opacity-100"
    }`}
  >
    {channels.map((channel) => (
      <li key={channel.key} className="min-h-0 overflow-hidden">
        <ChannelRow channel={channel} isSelected={channel.key === selectedKey} onSelect={onSelect} />
      </li>
    ))}
  </ul>
);
