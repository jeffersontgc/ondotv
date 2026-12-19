import type { RawSeriesEpisode, Series, SeriesEpisode } from "@/app/types/series";
import { BETTY_SERIE } from "@/app/utils/data";
import { getOkRuEmbedUrl } from "@/app/utils/series";

const normalizeEpisodes = (rawEpisodes: readonly RawSeriesEpisode[]): SeriesEpisode[] =>
  rawEpisodes.map((episode) => ({
    chapter: episode.chapter,
    title: episode.title,
    url: episode.url,
    embedUrl: getOkRuEmbedUrl(episode.url),
  }));

const SERIES_CATALOG: Series[] = [
  {
    slug: "yo-soy-betty-la-fea",
    title: "Yo soy Betty, la fea",
    subtitle: "Clásico de la televisión colombiana",
    synopsis:
      "Beatriz Pinzón Solano es una brillante economista cuya inteligencia contrasta con su apariencia poco convencional. Al entrar a trabajar en Ecomoda como secretaria de presidencia, deberá abrirse paso entre intrigas corporativas, amistades entrañables y un amor inesperado.",
    posterUrl: "/betty.jpg",
    backdropUrl: "/betty.jpg",
    year: 1999,
    genre: "Comedia · Drama · Telenovela",
    maturityRating: "TV-PG",
    episodes: normalizeEpisodes(BETTY_SERIE),
  },
];

export const getSeriesCatalog = (): Series[] => SERIES_CATALOG;

export const getSeriesBySlug = (slug: string): Series | null =>
  SERIES_CATALOG.find((series) => series.slug === slug) ?? null;

export const getSeriesEpisode = (
  series: Series,
  chapter: number,
): { episode: SeriesEpisode; previousChapter: number | null; nextChapter: number | null } | null => {
  const index = series.episodes.findIndex((item) => item.chapter === chapter);
  if (index === -1) return null;

  return {
    episode: series.episodes[index],
    previousChapter: index > 0 ? series.episodes[index - 1].chapter : null,
    nextChapter: index < series.episodes.length - 1 ? series.episodes[index + 1].chapter : null,
  };
};
