import type { Channel, ChannelFilters } from "@/app/types/channel";

export const filterChannels = (channels: readonly Channel[], filters: ChannelFilters): Channel[] =>
  channels.filter(
    (channel) =>
      (!filters.countryCode || channel.countryCode === filters.countryCode) &&
      (!filters.category || channel.category === filters.category) &&
      (!filters.isAlwaysOnOnly || channel.isAlwaysOn),
  );

/** Canal vecino dentro de la lista visible; si el actual no está en ella, empieza por el primero. */
export const getAdjacentChannel = (
  channels: readonly Channel[],
  currentKey: string | null,
  direction: 1 | -1,
): Channel | null => {
  if (channels.length === 0) return null;
  const currentIndex = channels.findIndex((channel) => channel.key === currentKey);
  if (currentIndex === -1) return channels[0];
  const nextIndex = (currentIndex + direction + channels.length) % channels.length;
  return channels[nextIndex];
};

export const getRelatedChannels = (
  channels: readonly Channel[],
  currentChannel: Channel,
  limit: number,
): Channel[] => {
  const related: Channel[] = [];
  for (const channel of channels) {
    if (related.length >= limit) break;
    if (channel.countryCode === currentChannel.countryCode && channel.key !== currentChannel.key) {
      related.push(channel);
    }
  }
  return related;
};
