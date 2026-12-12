import { LoaderCircle, RotateCcw, SkipForward, TriangleAlert } from "lucide-react";

import { ChannelLogo } from "@/app/components/channel-browser/ChannelLogo";
import type { Channel } from "@/app/types/channel";
import { ICON_STROKE_WIDTH } from "@/app/utils/category-icons";

interface PlayerLoadingOverlayProps {
  channel: Channel;
}

export const PlayerLoadingOverlay = ({ channel }: PlayerLoadingOverlayProps) => (
  <div role="status" className="absolute inset-0 grid place-items-center bg-black">
    <div className="skeleton absolute inset-0 opacity-40" aria-hidden />
    <div className="relative flex flex-col items-center gap-4 text-center">
      <ChannelLogo logoUrl={channel.logoUrl} name={channel.name} size="lg" />
      <div className="flex items-center gap-2 text-sm text-muted">
        <LoaderCircle aria-hidden strokeWidth={ICON_STROKE_WIDTH} className="size-4 motion-safe:animate-spin" />
        Conectando con {channel.name}…
      </div>
    </div>
  </div>
);

export const PlayerBufferingIndicator = () => (
  <div role="status" className="pointer-events-none absolute inset-0 grid place-items-center">
    <span className="grid size-14 place-items-center rounded-full bg-black/60">
      <LoaderCircle aria-label="Cargando video" strokeWidth={ICON_STROKE_WIDTH} className="size-7 text-white motion-safe:animate-spin" />
    </span>
  </div>
);

interface PlayerErrorOverlayProps {
  message: string;
  onRetry: () => void;
  onSkip: () => void;
}

export const PlayerErrorOverlay = ({ message, onRetry, onSkip }: PlayerErrorOverlayProps) => (
  <div role="alert" className="absolute inset-0 grid place-items-center bg-black/90 p-6">
    <div className="flex max-w-sm flex-col items-center gap-3 text-center">
      <span className="grid size-12 place-items-center rounded-full bg-warning/15">
        <TriangleAlert aria-hidden strokeWidth={ICON_STROKE_WIDTH} className="size-6 text-warning" />
      </span>
      <p className="font-semibold">Este canal no está disponible ahora</p>
      <p className="text-sm text-muted">{message}</p>
      <div className="mt-2 flex flex-wrap justify-center gap-2">
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl bg-surface-raised px-4 text-sm font-medium ring-1 ring-border hover:bg-surface-hover"
        >
          <RotateCcw aria-hidden strokeWidth={ICON_STROKE_WIDTH} className="size-4" />
          Reintentar
        </button>
        <button
          type="button"
          onClick={onSkip}
          className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-white hover:bg-primary/90"
        >
          <SkipForward aria-hidden strokeWidth={ICON_STROKE_WIDTH} className="size-4" />
          Siguiente canal
        </button>
      </div>
    </div>
  </div>
);
