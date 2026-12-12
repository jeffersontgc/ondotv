import { ChevronLeft, ChevronRight, Maximize, Minimize, Volume1, Volume2, VolumeX } from "lucide-react";

import { ICON_STROKE_WIDTH } from "@/app/utils/category-icons";
import { VOLUME_STEP } from "@/app/utils/constants";

interface PlayerControlBarProps {
  volume: number;
  isMuted: boolean;
  isFullscreen: boolean;
  onVolumeChange: (volume: number) => void;
  onToggleMute: () => void;
  onToggleFullscreen: () => void;
  onPrevious: () => void;
  onNext: () => void;
}

const LOW_VOLUME_THRESHOLD = 0.5;
const ICON_BUTTON_CLASS =
  "grid size-11 cursor-pointer place-items-center rounded-full text-white transition-colors duration-150 hover:bg-white/15";
const TEXT_BUTTON_CLASS =
  "inline-flex min-h-11 cursor-pointer items-center gap-1 rounded-full px-3 text-sm font-medium text-white transition-colors duration-150 hover:bg-white/15";

const VOLUME_ICON_CLASS = "size-6";

const VolumeIcon = ({ volume, isMuted }: { volume: number; isMuted: boolean }) => {
  if (isMuted || volume === 0) return <VolumeX aria-hidden strokeWidth={ICON_STROKE_WIDTH} className={VOLUME_ICON_CLASS} />;
  if (volume < LOW_VOLUME_THRESHOLD) return <Volume1 aria-hidden strokeWidth={ICON_STROKE_WIDTH} className={VOLUME_ICON_CLASS} />;
  return <Volume2 aria-hidden strokeWidth={ICON_STROKE_WIDTH} className={VOLUME_ICON_CLASS} />;
};

/**
 * Controles de transmisión en vivo: sin barra de progreso ni pausa,
 * solo cambiar de canal, volumen y pantalla completa.
 */
export const PlayerControlBar = ({
  volume,
  isMuted,
  isFullscreen,
  onVolumeChange,
  onToggleMute,
  onToggleFullscreen,
  onPrevious,
  onNext,
}: PlayerControlBarProps) => {
  const displayedVolume = isMuted ? 0 : volume;
  const FullscreenIcon = isFullscreen ? Minimize : Maximize;

  return (
    <div className="absolute inset-x-0 bottom-0 flex items-center gap-1 bg-linear-to-t from-black/90 via-black/50 to-transparent px-2 pb-2 pt-16 sm:px-6 sm:pb-4">
      <button type="button" onClick={onPrevious} className={TEXT_BUTTON_CLASS}>
        <ChevronLeft aria-hidden strokeWidth={ICON_STROKE_WIDTH} className="size-5" />
        <span className="hidden sm:inline">Anterior</span>
        <span className="sr-only sm:hidden">Canal anterior</span>
      </button>
      <button type="button" onClick={onNext} className={TEXT_BUTTON_CLASS}>
        <span className="hidden sm:inline">Siguiente</span>
        <span className="sr-only sm:hidden">Canal siguiente</span>
        <ChevronRight aria-hidden strokeWidth={ICON_STROKE_WIDTH} className="size-5" />
      </button>

      <div className="ml-auto flex items-center gap-1">
        <button
          type="button"
          onClick={onToggleMute}
          aria-label={isMuted ? "Activar sonido" : "Silenciar"}
          className={ICON_BUTTON_CLASS}
        >
          <VolumeIcon volume={volume} isMuted={isMuted} />
        </button>
        <input
          type="range"
          min={0}
          max={1}
          step={VOLUME_STEP}
          value={displayedVolume}
          onChange={(e) => onVolumeChange(Number(e.target.value))}
          aria-label="Volumen"
          aria-valuetext={`${Math.round(displayedVolume * 100)}%`}
          className="h-11 w-20 cursor-pointer accent-primary sm:w-28"
        />
        <button
          type="button"
          onClick={onToggleFullscreen}
          aria-label={isFullscreen ? "Salir de pantalla completa" : "Pantalla completa"}
          className={ICON_BUTTON_CLASS}
        >
          <FullscreenIcon aria-hidden strokeWidth={ICON_STROKE_WIDTH} className="size-6" />
        </button>
      </div>
    </div>
  );
};
