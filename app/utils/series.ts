import type { EpisodeRange, SeriesEpisode } from "@/app/types/series";

export const EPISODES_PER_RANGE = 25;
const OK_RU_VIDEO_REGEX = /ok\.ru\/video\/(\d+)/;

export const QUALITY_LABELS: Readonly<Record<string, string>> = {
  ultra: "4K",
  quad: "1440p",
  full: "1080p",
  hd: "720p",
  sd: "480p",
  low: "360p",
  lowest: "240p",
  mobile: "144p",
};

export const PLAYBACK_SPEEDS = [0.75, 1, 1.25, 1.5, 2] as const;

export const extractOkRuVideoId = (url: string): string | null => {
  const match = OK_RU_VIDEO_REGEX.exec(url);
  return match ? match[1] : null;
};

/** Convierte una URL de ok.ru/video/<id> en su URL embebible de reproductor. */
export const getOkRuEmbedUrl = (url: string): string => {
  const videoId = extractOkRuVideoId(url);
  if (!videoId) return url;
  return `https://ok.ru/videoembed/${videoId}?autoplay=1`;
};

export const formatVideoTime = (seconds: number): string => {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const totalSeconds = Math.floor(seconds);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;
  const paddedSecs = String(secs).padStart(2, "0");

  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, "0")}:${paddedSecs}`;
  }
  return `${minutes}:${paddedSecs}`;
};

export const formatChapterBadge = (chapter: number): string => String(chapter).padStart(2, "0");

export const buildEpisodeRanges = (totalEpisodes: number, rangeSize = EPISODES_PER_RANGE): EpisodeRange[] => {
  if (totalEpisodes <= 0) return [];
  const ranges: EpisodeRange[] = [];

  for (let start = 1; start <= totalEpisodes; start += rangeSize) {
    const end = Math.min(start + rangeSize - 1, totalEpisodes);
    ranges.push({
      label: `${start}–${end}`,
      startChapter: start,
      endChapter: end,
    });
  }

  return ranges;
};

export const filterEpisodesByRangeAndQuery = (
  episodes: readonly SeriesEpisode[],
  range: EpisodeRange | null,
  query: string,
): SeriesEpisode[] => {
  const normalizedQuery = query.trim().toLowerCase();

  if (normalizedQuery) {
    return episodes.filter(
      (episode) =>
        episode.title.toLowerCase().includes(normalizedQuery) ||
        String(episode.chapter).includes(normalizedQuery),
    );
  }

  if (!range) return [...episodes];

  return episodes.filter(
    (episode) => episode.chapter >= range.startChapter && episode.chapter <= range.endChapter,
  );
};

export const getSeriesProgressStorageKey = (slug: string): string => `ondo:series:progress:${slug}`;
