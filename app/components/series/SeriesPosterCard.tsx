import { Play } from "lucide-react";
import Image from "next/image";
import { memo } from "react";

import type { Series } from "@/app/types/series";
import { ICON_STROKE_WIDTH } from "@/app/utils/category-icons";

interface SeriesPosterCardProps {
  series: Series;
  isSelected: boolean;
  onSelect: (slug: string) => void;
}

export const SeriesPosterCard = memo(({ series, isSelected, onSelect }: SeriesPosterCardProps) => (
  <button
    type="button"
    onClick={() => onSelect(series.slug)}
    aria-pressed={isSelected}
    className={`group relative flex w-44 shrink-0 cursor-pointer flex-col overflow-hidden rounded-xl bg-surface text-left transition-all duration-300 sm:w-52 ${
      isSelected
        ? "ring-2 ring-primary shadow-lg shadow-primary/20"
        : "ring-1 ring-border hover:-translate-y-1 hover:ring-primary/60"
    }`}
  >
    <div className="relative aspect-[2/3] w-full overflow-hidden bg-black">
      <Image
        src={series.posterUrl}
        alt={`Portada de ${series.title}`}
        fill
        sizes="(min-width: 640px) 208px, 176px"
        className="object-cover transition-transform duration-500 group-hover:scale-105"
      />
      <div
        aria-hidden
        className="absolute inset-0 bg-gradient-to-t from-black via-black/25 to-transparent opacity-90"
      />

      <span className="absolute top-2.5 right-2.5 rounded-md bg-black/75 px-2 py-0.5 font-mono text-[11px] font-semibold text-white ring-1 ring-white/15 backdrop-blur-sm">
        {series.episodes.length} caps
      </span>

      <span
        aria-hidden
        className="absolute inset-0 grid place-items-center opacity-0 transition-opacity duration-300 group-hover:opacity-100"
      >
        <span className="grid size-12 place-items-center rounded-full bg-primary text-white shadow-lg">
          <Play strokeWidth={ICON_STROKE_WIDTH} className="ml-0.5 size-5 fill-current" />
        </span>
      </span>

      <div className="absolute inset-x-0 bottom-0 p-3">
        <p className="line-clamp-2 text-sm font-bold leading-snug text-white">{series.title}</p>
        <p className="mt-1 text-xs text-muted">{series.year} · {series.subtitle}</p>
      </div>
    </div>
  </button>
));

SeriesPosterCard.displayName = "SeriesPosterCard";
