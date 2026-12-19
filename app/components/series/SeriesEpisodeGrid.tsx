"use client";

import { Search, X } from "lucide-react";
import { type ChangeEvent, useCallback, useMemo, useState } from "react";

import { SeriesEpisodeCard } from "@/app/components/series/SeriesEpisodeCard";
import { DEFAULT_DEBOUNCE_MS, useDebounce } from "@/app/hooks/useDebounce";
import type { Series } from "@/app/types/series";
import { ICON_STROKE_WIDTH } from "@/app/utils/category-icons";
import { buildEpisodeRanges, filterEpisodesByRangeAndQuery } from "@/app/utils/series";

interface SeriesEpisodeGridProps {
  series: Series;
  lastWatchedChapter: number | null;
}

export const SeriesEpisodeGrid = ({ series, lastWatchedChapter }: SeriesEpisodeGridProps) => {
  const ranges = useMemo(() => buildEpisodeRanges(series.episodes.length), [series.episodes.length]);
  const [selectedRangeIndex, setSelectedRangeIndex] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const debouncedSearchQuery = useDebounce(searchQuery, DEFAULT_DEBOUNCE_MS);

  const activeRange = ranges[selectedRangeIndex] ?? null;

  const visibleEpisodes = useMemo(
    () => filterEpisodesByRangeAndQuery(series.episodes, activeRange, debouncedSearchQuery),
    [series.episodes, activeRange, debouncedSearchQuery],
  );

  const handleSearchChange = useCallback((e: ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
  }, []);

  const handleClearSearch = useCallback(() => {
    setSearchQuery("");
  }, []);

  const isSearching = debouncedSearchQuery.trim().length > 0;

  return (
    <section id="episodios" aria-label={`Episodios de ${series.title}`} className="space-y-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">Episodios</h2>
          <p className="text-xs text-muted sm:text-sm">
            {series.title} · <span className="font-mono text-foreground">{series.episodes.length}</span> capítulos
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search
            aria-hidden
            strokeWidth={ICON_STROKE_WIDTH}
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={handleSearchChange}
            placeholder="Buscar capítulo (ej. 45)…"
            aria-label="Buscar capítulo"
            className="h-10 w-full rounded-xl border border-border bg-surface pr-9 pl-9 text-sm text-foreground placeholder:text-muted focus:border-primary focus:outline-none"
          />
          {searchQuery.length > 0 && (
            <button
              type="button"
              onClick={handleClearSearch}
              aria-label="Limpiar búsqueda"
              className="absolute top-1/2 right-2.5 grid size-6 -translate-y-1/2 cursor-pointer place-items-center rounded-md text-muted hover:bg-surface-hover hover:text-foreground"
            >
              <X aria-hidden strokeWidth={ICON_STROKE_WIDTH} className="size-3.5" />
            </button>
          )}
        </div>
      </div>

      {!isSearching && ranges.length > 1 && (
        <div role="tablist" aria-label="Bloques de capítulos" className="flex flex-wrap gap-2">
          {ranges.map((range, index) => {
            const isSelected = index === selectedRangeIndex;
            return (
              <button
                key={range.label}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setSelectedRangeIndex(index)}
                className={`cursor-pointer rounded-lg px-3 py-1.5 font-mono text-xs font-semibold transition-colors ${
                  isSelected
                    ? "bg-primary text-white shadow-sm"
                    : "bg-surface text-muted ring-1 ring-border hover:bg-surface-hover hover:text-foreground"
                }`}
              >
                Caps. {range.label}
              </button>
            );
          })}
        </div>
      )}

      {visibleEpisodes.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {visibleEpisodes.map((episode) => (
            <SeriesEpisodeCard
              key={episode.chapter}
              seriesSlug={series.slug}
              seriesTitle={series.title}
              posterUrl={series.posterUrl}
              episode={episode}
              isLastWatched={lastWatchedChapter === episode.chapter}
            />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-border bg-surface px-6 py-12 text-center">
          <p className="text-sm font-semibold text-foreground">No se encontraron capítulos</p>
          <p className="mt-1 text-xs text-muted">
            No hay coincidencias para &ldquo;{searchQuery.trim()}&rdquo;.
          </p>
          <button
            type="button"
            onClick={handleClearSearch}
            className="mt-4 cursor-pointer rounded-xl bg-surface-raised px-4 py-2 text-xs font-semibold text-foreground ring-1 ring-border hover:bg-surface-hover"
          >
            Ver todos los capítulos
          </button>
        </div>
      )}
    </section>
  );
};
