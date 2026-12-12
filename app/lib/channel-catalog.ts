import "server-only";

import { CHANNELS_FOR_CONTRY } from "@/app/components/chanels";
import iptvOrgData from "@/app/data/iptv-org-channels.json";
import type { Channel, ChannelCategory, CountryOption, IptvOrgChannel, RawChannel } from "@/app/types/channel";
import {
  ALWAYS_ON_EXCLUDED_TAG,
  CATEGORY_NAME_PATTERNS,
  GEO_BLOCKED_TAG,
  IPTV_ORG_CATEGORY_MAP,
  MOVIES_GROUP_CODE,
  MOVIES_GROUP_NAME,
} from "@/app/utils/constants";
import { normalizeText } from "@/app/utils/text";

const channelGroups: Record<string, readonly RawChannel[]> = CHANNELS_FOR_CONTRY;
const iptvOrgChannels: readonly IptvOrgChannel[] = iptvOrgData.channels;

const regionNames = new Intl.DisplayNames("es", { type: "region" });

const getCountryName = (countryCode: string): string =>
  countryCode === MOVIES_GROUP_CODE ? MOVIES_GROUP_NAME : (regionNames.of(countryCode) ?? countryCode);

/** "5tv.ar@SD" → "5tv.ar": las categorías son del canal, no de la señal. */
const getChannelId = (feedId: string): string => feedId.split("@")[0];

/** La primera categoría específica gana a "general" ("general, news" → noticias). */
const mapIptvCategories = (categories: readonly string[]): ChannelCategory | null => {
  const mapped = categories.map((category) => IPTV_ORG_CATEGORY_MAP[category]).filter(Boolean);
  return mapped.find((category) => category !== "general") ?? mapped[0] ?? null;
};

const detectCategoryByName = (normalizedName: string): ChannelCategory => {
  const match = CATEGORY_NAME_PATTERNS.find(([, pattern]) => pattern.test(normalizedName));
  return match ? match[0] : "general";
};

const iptvCategoryByChannelId = new Map(
  iptvOrgChannels.map((channel) => [getChannelId(channel.id), mapIptvCategories(channel.categories)]),
);

interface ChannelSource {
  key: string;
  name: string;
  countryCode: string;
  category: ChannelCategory | null;
  resolution: string | null;
  logoUrl: string | null;
  streamUrl: string;
  labels: readonly string[];
}

const toChannel = (source: ChannelSource): Channel => {
  const countryName = getCountryName(source.countryCode);
  const normalizedName = normalizeText(source.name);

  return {
    key: source.key,
    name: source.name,
    countryCode: source.countryCode,
    countryName,
    category: source.category ?? detectCategoryByName(normalizedName),
    resolution: source.resolution,
    logoUrl: source.logoUrl,
    streamUrl: source.streamUrl,
    isAlwaysOn: !source.labels.includes(ALWAYS_ON_EXCLUDED_TAG),
    isGeoBlocked: source.labels.includes(GEO_BLOCKED_TAG),
  };
};

const getCuratedSources = (): ChannelSource[] =>
  Object.entries(channelGroups).flatMap(([countryCode, groupChannels]) =>
    groupChannels.map((rawChannel, index) => ({
      // id viene nulo o repetido en parte del catálogo: la clave es posicional y estable.
      key: `${countryCode}-${index}`,
      name: rawChannel.nombre,
      countryCode,
      category:
        countryCode === MOVIES_GROUP_CODE
          ? "movies"
          : ((rawChannel.id ? iptvCategoryByChannelId.get(getChannelId(rawChannel.id)) : null) ?? null),
      resolution: rawChannel.resolucion,
      logoUrl: rawChannel.logo,
      streamUrl: rawChannel.url,
      labels: rawChannel.etiquetas,
    })),
  );

/** Canales de iptv-org que no estén ya en la lista propia (por id de señal o por URL). */
const getIptvOrgSources = (curatedSources: readonly ChannelSource[]): ChannelSource[] => {
  const curatedUrls = new Set(curatedSources.map((source) => source.streamUrl));
  const curatedIds = new Set(
    Object.values(channelGroups).flatMap((groupChannels) => groupChannels.map((rawChannel) => rawChannel.id)),
  );

  return iptvOrgChannels
    .filter((channel) => !curatedIds.has(channel.id) && !curatedUrls.has(channel.streamUrl))
    .map((channel) => ({
      key: `iptv-${channel.id}`,
      name: channel.name,
      countryCode: channel.countryCode,
      category: mapIptvCategories(channel.categories),
      resolution: channel.quality,
      logoUrl: channel.logoUrl,
      streamUrl: channel.streamUrl,
      labels: channel.labels,
    }));
};

const compareChannels = (first: Channel, second: Channel): number =>
  first.countryName.localeCompare(second.countryName, "es") || first.name.localeCompare(second.name, "es");

const buildCountryOptions = (channels: readonly Channel[]): CountryOption[] => {
  const countByCode = new Map<string, CountryOption>();
  for (const channel of channels) {
    const option = countByCode.get(channel.countryCode);
    if (option) option.channelCount += 1;
    else countByCode.set(channel.countryCode, { code: channel.countryCode, name: channel.countryName, channelCount: 1 });
  }
  return [...countByCode.values()].sort((first, second) => first.name.localeCompare(second.name, "es"));
};

export const getChannelCatalog = (): { channels: Channel[]; countries: CountryOption[] } => {
  const curatedSources = getCuratedSources();
  const channels = [...curatedSources, ...getIptvOrgSources(curatedSources)].map(toChannel).sort(compareChannels);
  return { channels, countries: buildCountryOptions(channels) };
};
