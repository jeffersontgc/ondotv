export type ChannelCategory =
  | "news"
  | "sports"
  | "music"
  | "religious"
  | "kids"
  | "movies"
  | "entertainment"
  | "documentary"
  | "education"
  | "general";

/** Forma cruda de cada canal en app/components/chanels.ts */
export interface RawChannel {
  id: string | null;
  pais: string;
  nombre: string;
  resolucion: string | null;
  etiquetas: readonly string[];
  logo: string | null;
  grupo: string;
  url: string;
  userAgent?: string;
}

/** Forma de cada canal en app/data/iptv-org-channels.json (lo genera scripts/sync-iptv-org.mjs). */
export interface IptvOrgChannel {
  id: string;
  name: string;
  countryCode: string;
  categories: readonly string[];
  logoUrl: string | null;
  streamUrl: string;
  quality: string | null;
  labels: readonly string[];
}

export interface Channel {
  key: string;
  name: string;
  countryCode: string;
  countryName: string;
  category: ChannelCategory;
  resolution: string | null;
  logoUrl: string | null;
  streamUrl: string;
  isAlwaysOn: boolean;
  isGeoBlocked: boolean;
}

export interface CountryOption {
  code: string;
  name: string;
  channelCount: number;
}

export interface ChannelFilters {
  countryCode: string | null;
  category: ChannelCategory | null;
  isAlwaysOnOnly: boolean;
}

export type PlaybackStatus = "loading" | "buffering" | "playing" | "error";
