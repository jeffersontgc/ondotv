import type { ChannelCategory, ChannelFilters } from "@/app/types/channel";

export const APP_NAME = "Ondo";
export const APP_TAGLINE = "TV en vivo";

export const CHANNELS_PER_PAGE = 10;
export const RELATED_CHANNELS_LIMIT = 8;
export const PLAYBACK_TIMEOUT_MS = 15_000;
export const PLAYER_CHROME_IDLE_MS = 3_000;
export const DEFAULT_VOLUME = 0.8;
export const VOLUME_STEP = 0.05;

export const MOVIES_GROUP_CODE = "CINE";
export const ALWAYS_ON_EXCLUDED_TAG = "Not 24/7";
export const GEO_BLOCKED_TAG = "Geo-blocked";

export const DEFAULT_FILTERS: ChannelFilters = {
  countryCode: null,
  category: null,
  isAlwaysOnOnly: false,
};

export const CATEGORY_LABELS: Record<ChannelCategory, string> = {
  news: "Noticias",
  sports: "Deportes",
  music: "Música y radio",
  religious: "Religión",
  kids: "Infantil",
  movies: "Cine y series",
  entertainment: "Entretenimiento",
  documentary: "Documentales",
  education: "Educación",
  general: "General",
};

export const CATEGORY_ORDER: readonly ChannelCategory[] = [
  "general",
  "news",
  "sports",
  "entertainment",
  "movies",
  "documentary",
  "music",
  "kids",
  "education",
  "religious",
];

/** Categorías de iptv-org (https://iptv-org.github.io/api/categories.json) → categorías de la app. */
export const IPTV_ORG_CATEGORY_MAP: Readonly<Record<string, ChannelCategory>> = {
  news: "news",
  weather: "news",
  business: "news",
  sports: "sports",
  outdoor: "sports",
  auto: "sports",
  music: "music",
  religious: "religious",
  kids: "kids",
  animation: "kids",
  family: "kids",
  movies: "movies",
  series: "movies",
  classic: "movies",
  comedy: "entertainment",
  entertainment: "entertainment",
  lifestyle: "entertainment",
  cooking: "entertainment",
  relax: "entertainment",
  shop: "entertainment",
  woman: "entertainment",
  interactive: "entertainment",
  documentary: "documentary",
  science: "documentary",
  travel: "documentary",
  culture: "documentary",
  education: "education",
  general: "general",
  public: "general",
  legislative: "general",
};

export const MOVIES_GROUP_NAME = "Cine";

/**
 * El catálogo no trae categoría: se infiere por nombre. El orden importa,
 * gana la primera coincidencia y lo que no coincide queda como "general".
 */
export const CATEGORY_NAME_PATTERNS: readonly [ChannelCategory, RegExp][] = [
  ["movies", /\b(cine|cinema|movies?|films?|series|hbo|amc|star channel|novelas?|telenovelas?)\b/i],
  ["religious", /\b(cristian[ao]?|iglesia|evangel\w*|catolic[ao]|enlace|esne|dios|ewtn|jesus|bethel|gospel|adventista|biblia|maria vision)\b/i],
  ["sports", /\b(deportes?|deportiva|sports?|espn|futbol|gol|tyc|tdn|win|tudn)\b/i],
  ["news", /\b(noticias?|news|informativo|noticiero|24 ?h(oras)?|cnn|telediario|diario|canal 24)\b/i],
  ["music", /\b(musica|music|radio|fm|hits|tropical|salsa|reggaeton|mtv|beats|stereo)\b/i],
  ["kids", /\b(kids|infantil|ninos|cartoons?|disney|nick|junior|baby)\b/i],
];
