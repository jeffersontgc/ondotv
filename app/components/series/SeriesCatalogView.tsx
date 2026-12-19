"use client";

import { useCallback, useMemo, useState } from "react";

import { SeriesEpisodeGrid } from "@/app/components/series/SeriesEpisodeGrid";
import { SeriesHero } from "@/app/components/series/SeriesHero";
import { SeriesPosterCard } from "@/app/components/series/SeriesPosterCard";
import { useSeriesProgress } from "@/app/hooks/useSeriesProgress";
import type { Series } from "@/app/types/series";

interface SeriesCatalogViewProps {
  seriesList: Series[];
}

export const SeriesCatalogView = ({ seriesList }: SeriesCatalogViewProps) => {
  const [selectedSlug, setSelectedSlug] = useState<string>(seriesList[0]?.slug ?? "");
  const activeSeries = useMemo(
    () => seriesList.find((item) => item.slug === selectedSlug) ?? seriesList[0] ?? null,
    [seriesList, selectedSlug],
  );
  const lastWatchedChapter = useSeriesProgress(activeSeries?.slug ?? "");

  const handleSelectSeries = useCallback((slug: string) => {
    setSelectedSlug(slug);
  }, []);

  if (!activeSeries) {
    return (
      <main className="grid flex-1 place-items-center p-6 text-center">
        <p className="text-muted">No hay series disponibles en el catálogo.</p>
      </main>
    );
  }

  return (
    <main className="flex-1 overflow-y-auto pb-14">
      <SeriesHero series={activeSeries} lastWatchedChapter={lastWatchedChapter} />

      <div className="mx-auto max-w-7xl space-y-10 px-4 pt-8 sm:px-6 lg:px-8">
        <section aria-label="Catálogo de series" className="space-y-4">
          <div className="flex items-baseline justify-between">
            <h2 className="text-lg font-bold tracking-tight text-foreground sm:text-xl">
              Series disponibles
            </h2>
            <span className="font-mono text-xs text-muted">{seriesList.length} en catálogo</span>
          </div>

          <div className="thin-scrollbar flex gap-4 overflow-x-auto pb-2">
            {seriesList.map((series) => (
              <SeriesPosterCard
                key={series.slug}
                series={series}
                isSelected={series.slug === activeSeries.slug}
                onSelect={handleSelectSeries}
              />
            ))}
          </div>
        </section>

        <SeriesEpisodeGrid series={activeSeries} lastWatchedChapter={lastWatchedChapter} />
      </div>
    </main>
  );
};
