import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { SeriesPlayerView } from "@/app/components/series/SeriesPlayerView";
import { getSeriesBySlug, getSeriesCatalog, getSeriesEpisode } from "@/app/lib/series-catalog";
import { APP_NAME } from "@/app/utils/constants";

interface SeriesWatchPageProps {
  params: Promise<{
    slug: string;
    chapter: string;
  }>;
}

export const generateStaticParams = () =>
  getSeriesCatalog().flatMap((series) =>
    series.episodes.map((episode) => ({
      slug: series.slug,
      chapter: String(episode.chapter),
    })),
  );

export const generateMetadata = async ({ params }: SeriesWatchPageProps): Promise<Metadata> => {
  const { slug, chapter } = await params;
  const series = getSeriesBySlug(slug);
  const chapterNumber = Number.parseInt(chapter, 10);
  const result = series && Number.isFinite(chapterNumber) ? getSeriesEpisode(series, chapterNumber) : null;

  if (!series || !result) {
    return { title: `Episodio no encontrado · ${APP_NAME}` };
  }

  return {
    title: `${series.title} · ${result.episode.title} · ${APP_NAME}`,
    description: `Reproduciendo ${result.episode.title} de ${series.title} en ${APP_NAME}.`,
  };
};

const SeriesPlayerFallback = () => (
  <div role="status" aria-label="Cargando reproductor" className="flex h-dvh w-full flex-col bg-black">
    <div className="h-15 shrink-0 border-b border-white/10 bg-surface" />
    <div className="skeleton flex-1" />
  </div>
);

const SeriesWatchContent = async ({ params }: SeriesWatchPageProps) => {
  const { slug, chapter } = await params;
  const series = getSeriesBySlug(slug);
  const chapterNumber = Number.parseInt(chapter, 10);
  const episodeData = series && Number.isFinite(chapterNumber) ? getSeriesEpisode(series, chapterNumber) : null;

  if (!series || !episodeData) {
    notFound();
  }

  return (
    <SeriesPlayerView
      series={series}
      episode={episodeData.episode}
      previousChapter={episodeData.previousChapter}
      nextChapter={episodeData.nextChapter}
    />
  );
};

const SeriesWatchPage = ({ params }: SeriesWatchPageProps) => (
  <Suspense fallback={<SeriesPlayerFallback />}>
    <SeriesWatchContent params={params} />
  </Suspense>
);

export default SeriesWatchPage;
