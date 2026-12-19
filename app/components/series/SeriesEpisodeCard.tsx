import { Play } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { memo } from "react";

import type { SeriesEpisode } from "@/app/types/series";
import { ICON_STROKE_WIDTH } from "@/app/utils/category-icons";
import { formatChapterBadge } from "@/app/utils/series";

interface SeriesEpisodeCardProps {
  seriesSlug: string;
  seriesTitle: string;
  posterUrl: string;
  episode: SeriesEpisode;
  isLastWatched: boolean;
}

export const SeriesEpisodeCard = memo(
  ({ seriesSlug, seriesTitle, posterUrl, episode, isLastWatched }: SeriesEpisodeCardProps) => (
    <Link
      href={`/series/${seriesSlug}/ver/${episode.chapter}`}
      className={`group flex flex-col overflow-hidden rounded-xl bg-surface transition-all duration-200 hover:-translate-y-0.5 hover:bg-surface-raised ${
        isLastWatched ? "ring-2 ring-primary/80" : "ring-1 ring-border hover:ring-primary/50"
      }`}
    >
      <div className="relative aspect-video w-full overflow-hidden bg-black">
        <Image
          src={posterUrl}
          alt=""
          aria-hidden
          fill
          sizes="(min-width: 1280px) 25vw, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          className="object-cover opacity-75 transition-transform duration-300 group-hover:scale-105 group-hover:opacity-90"
        />
      <div
        aria-hidden
        className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent"
      />

      <span className="absolute top-2 left-2 rounded-md bg-black/75 px-2 py-0.5 font-mono text-xs font-bold text-white ring-1 ring-white/15">
        E{formatChapterBadge(episode.chapter)}
      </span>

      {isLastWatched && (
        <span className="absolute top-2 right-2 rounded-md bg-primary px-2 py-0.5 text-[11px] font-semibold text-white shadow">
          Último visto
        </span>
      )}

      <span
        aria-hidden
        className="absolute inset-0 grid place-items-center"
      >
        <span className="grid size-11 place-items-center rounded-full bg-black/65 text-white ring-1 ring-white/30 backdrop-blur-sm transition-all duration-200 group-hover:scale-110 group-hover:bg-primary group-hover:ring-primary">
          <Play strokeWidth={ICON_STROKE_WIDTH} className="ml-0.5 size-5 fill-current" />
        </span>
      </span>
    </div>

    <div className="flex flex-1 flex-col justify-between gap-1 p-3.5">
      <div className="flex items-baseline justify-between gap-2">
        <h3 className="text-sm font-semibold text-foreground transition-colors group-hover:text-primary-text">
          {episode.title}
        </h3>
        <span className="shrink-0 font-mono text-xs text-muted">#{episode.chapter}</span>
      </div>
      <p className="text-xs text-muted">{seriesTitle}</p>
    </div>
  </Link>
  ),
);

SeriesEpisodeCard.displayName = "SeriesEpisodeCard";
