const DIACRITICS_PATTERN = /[̀-ͯ]/g;

/** Minúsculas y sin acentos, para comparar búsquedas ("México" === "mexico"). */
export const normalizeText = (value: string): string =>
  value.normalize("NFD").replace(DIACRITICS_PATTERN, "").toLowerCase().trim();

export const getInitials = (name: string): string =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() ?? "")
    .join("");

const numberFormatter = new Intl.NumberFormat("es");

export const formatCount = (value: number): string => numberFormatter.format(value);

const FULL_HD_MIN_LINES = 1080;
const HD_MIN_LINES = 720;

/** "1080p" → "FHD", "720p" → "HD", resto → "SD"; null si el catálogo no la informa. */
export const getQualityLabel = (resolution: string | null): string | null => {
  if (!resolution) return null;
  const lines = Number.parseInt(resolution, 10);
  if (Number.isNaN(lines)) return null;
  if (lines >= FULL_HD_MIN_LINES) return "FHD";
  return lines >= HD_MIN_LINES ? "HD" : "SD";
};
