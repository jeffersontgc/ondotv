"use client";

import { Play, Search, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { type ChangeEvent, memo, useCallback, useMemo, useState } from "react";

import { DEFAULT_DEBOUNCE_MS, useDebounce } from "@/app/hooks/useDebounce";
import type { Series } from "@/app/types/series";
import { ICON_STROKE_WIDTH } from "@/app/utils/category-icons";
import {
  EPISODES_PER_RANGE,
  buildEpisodeRanges,
  filterEpisodesByRangeAndQuery,
  formatChapterBadge,
} from "@/app/utils/series";

interface SeriesEpisodeDrawerProps {
  series: Series;
  currentChapter: number;
  isOpen: boolean;
  onClose: () => void;
}

export const SeriesEpisodeDrawer = memo(
  ({ series, currentChapter, isOpen, onClose }: SeriesEpisodeDrawerProps) => {
    const ranges = useMemo(() => buildEpisodeRanges(series.episodes.length), [series.episodes.length]);
    const initialRangeIndex = Math.max(0, Math.floor((currentChapter - 1) / EPISODES_PER_RANGE));
    const [selectedRangeIndex, setSelectedRangeIndex] = useState(initialRangeIndex);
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
      <div
        aria-hidden={!isOpen}
        className={`fixed inset-0 z-40 flex flex-col justify-end transition-opacity duration-200 ease-out ${
          isOpen ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
        }`}
      >
        {/* Área superior libre para seguir viendo el reproductor; clic cierra el panel */}
        <div
          aria-hidden
          onClick={onClose}
          className="flex-1 bg-gradient-to-t from-black/75 via-black/20 to-transparent"
        />

        <section
          aria-label="Lista de episodios"
          className={`relative z-10 w-full border-t border-white/15 bg-gradient-to-t from-black via-black/95 to-black/85 px-4 pt-4 pb-5 shadow-2xl backdrop-blur-md transition-transform duration-200 ease-out sm:px-8 ${
            isOpen ? "translate-y-0" : "translate-y-6"
          }`}
        >
          <div className="mx-auto max-w-7xl space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3">
                <div>
                  <h2 className="text-base font-bold text-white sm:text-lg">Episodios</h2>
                  <p className="text-xs text-muted">
                    {series.title} · {series.episodes.length} capítulos
                  </p>
                </div>

                {!isSearching && ranges.length > 1 && (
                  <div className="flex flex-wrap gap-1.5">
                    {ranges.map((range, index) => {
                      const isSelected = index === selectedRangeIndex;
                      return (
                        <button
                          key={range.label}
                          type="button"
                          onClick={() => setSelectedRangeIndex(index)}
                          className={`cursor-pointer rounded-full px-3 py-1 font-mono text-[11px] font-semibold transition-colors ${
                            isSelected
                              ? "bg-white text-black"
                              : "bg-white/10 text-white/75 hover:bg-white/20 hover:text-white"
                          }`}
                        >
                          {range.label}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2">
                <div className="relative w-44 sm:w-56">
                  <Search
                    aria-hidden
                    strokeWidth={ICON_STROKE_WIDTH}
                    className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted"
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={handleSearchChange}
                    placeholder="Ir a capítulo…"
                    aria-label="Buscar capítulo"
                    className="h-9 w-full rounded-full border border-white/15 bg-white/10 pr-8 pl-8 text-xs text-white placeholder:text-muted focus:border-white/50 focus:outline-none"
                  />
                  {searchQuery.length > 0 && (
                    <button
                      type="button"
                      onClick={handleClearSearch}
                      aria-label="Limpiar búsqueda"
                      className="absolute top-1/2 right-2 grid size-5 -translate-y-1/2 cursor-pointer place-items-center rounded-full text-muted hover:text-white"
                    >
                      <X aria-hidden strokeWidth={ICON_STROKE_WIDTH} className="size-3.5" />
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Cerrar lista de episodios"
                  className="grid size-9 cursor-pointer place-items-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
                >
                  <X aria-hidden strokeWidth={ICON_STROKE_WIDTH} className="size-4" />
                </button>
              </div>
            </div>

            {visibleEpisodes.length > 0 ? (
              <ul className="thin-scrollbar flex snap-x gap-3.5 overflow-x-auto pb-2">
                {visibleEpisodes.map((episode) => {
                  const isCurrent = episode.chapter === currentChapter;
                  return (
                    <li key={episode.chapter} className="w-52 shrink-0 snap-start sm:w-60">
                      <Link
                        href={`/series/${series.slug}/ver/${episode.chapter}`}
                        onClick={onClose}
                        aria-current={isCurrent ? "page" : undefined}
                        className={`group flex flex-col overflow-hidden rounded-xl bg-surface-raised/80 transition-all duration-200 hover:bg-surface-hover ${
                          isCurrent
                            ? "ring-2 ring-white"
                            : "ring-1 ring-white/10 hover:ring-white/40"
                        }`}
                      >
                        <div className="relative aspect-video w-full overflow-hidden bg-black">
                          <Image
                            src={series.posterUrl}
                            alt=""
                            aria-hidden
                            fill
                            sizes="240px"
                            className="object-cover opacity-80 transition-transform duration-300 group-hover:scale-105"
                          />
                          <div
                            aria-hidden
                            className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent"
                          />

                          <span className="absolute top-2 left-2 rounded bg-black/75 px-1.5 py-0.5 font-mono text-[11px] font-bold text-white">
                            E{formatChapterBadge(episode.chapter)}
                          </span>

                          {isCurrent && (
                            <span className="absolute top-2 right-2 rounded bg-white px-1.5 py-0.5 text-[10px] font-bold uppercase text-black">
                              Viendo
                            </span>
                          )}

                          <span aria-hidden className="absolute inset-0 grid place-items-center">
                            <span className="grid size-10 place-items-center rounded-full bg-black/65 text-white ring-1 ring-white/30 transition-transform duration-200 group-hover:scale-110 group-hover:bg-white group-hover:text-black">
                              <Play strokeWidth={ICON_STROKE_WIDTH} className="ml-0.5 size-4 fill-current" />
                            </span>
                          </span>
                        </div>

                        <div className="flex items-center justify-between gap-2 px-3 py-2.5">
                          <p className="truncate text-xs font-semibold text-white sm:text-sm">
                            {episode.title}
                          </p>
                          <span className="shrink-0 font-mono text-[11px] text-muted">
                            #{episode.chapter}
                          </span>
                        </div>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <div className="py-6 text-center text-xs text-muted">
                No hay capítulos que coincidan con &ldquo;{searchQuery.trim()}&rdquo;.
              </div>
            )}
          </div>
        </section>
      </div>
    );
  },
);

SeriesEpisodeDrawer.displayName = "SeriesEpisodeDrawer";
