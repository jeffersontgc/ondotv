import { ListVideo, Play, Sparkles } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import type { Series } from "@/app/types/series";
import { ICON_STROKE_WIDTH } from "@/app/utils/category-icons";

interface SeriesHeroProps {
  series: Series;
  lastWatchedChapter: number | null;
}

export const SeriesHero = ({ series, lastWatchedChapter }: SeriesHeroProps) => {
  const resumeChapter = lastWatchedChapter ?? series.episodes[0]?.chapter ?? 1;
  const playLabel = lastWatchedChapter ? `Continuar Capítulo ${lastWatchedChapter}` : "Reproducir Capítulo 1";

  return (
    <section
      aria-label={`Serie destacada: ${series.title}`}
      className="relative isolate flex min-h-[420px] items-end overflow-hidden border-b border-border bg-black sm:min-h-[480px] lg:min-h-[540px]"
    >
      <Image
        src={series.backdropUrl}
        alt=""
        aria-hidden
        fill
        priority
        sizes="100vw"
        className="object-cover object-center opacity-55"
      />

      <div
        aria-hidden
        className="absolute inset-0 bg-gradient-to-t from-background via-background/75 to-black/30"
      />
      <div
        aria-hidden
        className="absolute inset-0 bg-gradient-to-r from-background via-background/80 to-transparent"
      />

      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <div className="max-w-2xl space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full bg-primary/20 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-primary-text ring-1 ring-primary/40">
            <Sparkles aria-hidden strokeWidth={ICON_STROKE_WIDTH} className="size-3.5" />
            <span>Serie destacada</span>
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-white sm:text-5xl">{series.title}</h1>

          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-muted sm:text-sm">
            <span className="font-semibold text-success">{series.year}</span>
            <span aria-hidden>·</span>
            <span className="rounded border border-border bg-surface/80 px-2 py-0.5 text-xs text-foreground">
              {series.maturityRating}
            </span>
            <span aria-hidden>·</span>
            <span className="font-mono text-foreground">{series.episodes.length} episodios</span>
            <span aria-hidden>·</span>
            <span>{series.genre}</span>
          </div>

          <p className="text-sm leading-relaxed text-muted sm:text-base">{series.synopsis}</p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              href={`/series/${series.slug}/ver/${resumeChapter}`}
              className="inline-flex min-h-11 items-center gap-2.5 rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-black transition-transform hover:scale-[1.02] hover:bg-white/90"
            >
              <Play aria-hidden strokeWidth={ICON_STROKE_WIDTH} className="size-4 fill-current" />
              <span>{playLabel}</span>
            </Link>

            {lastWatchedChapter && lastWatchedChapter > 1 && (
              <Link
                href={`/series/${series.slug}/ver/1`}
                className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-surface-raised/90 px-4 py-2.5 text-sm font-semibold text-foreground ring-1 ring-border backdrop-blur-sm transition-colors hover:bg-surface-hover"
              >
                <span>Ver desde el inicio</span>
              </Link>
            )}

            <a
              href="#episodios"
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-surface-raised/80 px-4 py-2.5 text-sm font-medium text-foreground ring-1 ring-border backdrop-blur-sm transition-colors hover:bg-surface-hover"
            >
              <ListVideo aria-hidden strokeWidth={ICON_STROKE_WIDTH} className="size-4" />
              <span>Episodios</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};
