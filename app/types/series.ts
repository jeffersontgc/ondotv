export interface RawSeriesEpisode {
  chapter: number;
  title: string;
  url: string;
}

export interface SeriesEpisode {
  chapter: number;
  title: string;
  url: string;
  embedUrl: string;
}

export interface Series {
  slug: string;
  title: string;
  subtitle: string;
  synopsis: string;
  posterUrl: string;
  backdropUrl: string;
  year: number;
  genre: string;
  maturityRating: string;
  episodes: SeriesEpisode[];
}

export interface EpisodeRange {
  label: string;
  startChapter: number;
  endChapter: number;
}
