"use client";

import {
  ListVideo,
  Maximize,
  Minimize,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  SkipForward,
  Volume2,
  VolumeX,
} from "lucide-react";
import Link from "next/link";
import { type ChangeEvent, memo, useCallback } from "react";

import type { NetworkStability, StreamQuality } from "@/app/hooks/useSeriesStream";
import { AUTO_QUALITY_VALUE } from "@/app/hooks/useSeriesStream";
import { ICON_STROKE_WIDTH } from "@/app/utils/category-icons";
import { PLAYBACK_SPEEDS, QUALITY_LABELS, formatVideoTime } from "@/app/utils/series";

interface SeriesPlayerControlsProps {
  title: string;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  bufferedTime: number;
  volume: number;
  isMuted: boolean;
  playbackRate: number;
  isFullscreen: boolean;
  qualities: readonly StreamQuality[];
  qualityMode: string;
  activeQualityName: string | null;
  stability: NetworkStability;
  seriesSlug: string;
  nextChapter: number | null;
  onTogglePlay: () => void;
  onSeek: (time: number) => void;
  onSkipSeconds: (delta: number) => void;
  onVolumeChange: (volume: number) => void;
  onToggleMute: () => void;
  onCycleSpeed: () => void;
  onSelectQuality: (qualityName: string) => void;
  onOpenEpisodes: () => void;
  onToggleFullscreen: () => void;
  onInteraction: () => void;
}

export const SeriesPlayerControls = memo(
  ({
    title,
    isPlaying,
    currentTime,
    duration,
    bufferedTime,
    volume,
    isMuted,
    playbackRate,
    isFullscreen,
    qualities,
    qualityMode,
    activeQualityName,
    stability,
    seriesSlug,
    nextChapter,
    onTogglePlay,
    onSeek,
    onSkipSeconds,
    onVolumeChange,
    onToggleMute,
    onCycleSpeed,
    onSelectQuality,
    onOpenEpisodes,
    onToggleFullscreen,
    onInteraction,
  }: SeriesPlayerControlsProps) => {
    const safeDuration = duration > 0 ? duration : 0;
    const progressPercent = safeDuration > 0 ? Math.min(100, (currentTime / safeDuration) * 100) : 0;
    const bufferedPercent = safeDuration > 0 ? Math.min(100, (bufferedTime / safeDuration) * 100) : 0;
    const remainingTime = Math.max(0, safeDuration - currentTime);

    const handleSeekInput = useCallback(
      (e: ChangeEvent<HTMLInputElement>) => {
        onInteraction();
        onSeek(Number(e.target.value));
      },
      [onInteraction, onSeek],
    );

    const handleVolumeInput = useCallback(
      (e: ChangeEvent<HTMLInputElement>) => {
        onInteraction();
        onVolumeChange(Number(e.target.value));
      },
      [onInteraction, onVolumeChange],
    );

    const handleQualitySelect = useCallback(
      (e: ChangeEvent<HTMLSelectElement>) => {
        onInteraction();
        onSelectQuality(e.target.value);
      },
      [onInteraction, onSelectQuality],
    );

    return (
      <div className="mx-auto w-full max-w-7xl space-y-2.5">
        {/* Fila superior: Título a la izquierda y tiempo restante a la derecha */}
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="truncate text-base font-semibold tracking-tight text-white sm:text-lg">
            {title}
          </h2>
          <span className="shrink-0 font-mono text-xs font-medium text-white/90 sm:text-sm">
            -{formatVideoTime(remainingTime)}
          </span>
        </div>

        {/* Barra de progreso blanca estilo HBO con indicador circular */}
        <div className="group/timeline relative flex h-5 items-center">
          <div className="relative h-1 w-full rounded-full bg-white/25 transition-all group-hover/timeline:h-1.5">
            <div
              className="absolute inset-y-0 left-0 rounded-full bg-white/35"
              style={{ width: `${bufferedPercent}%` }}
            />
            <div
              className="absolute inset-y-0 left-0 rounded-full bg-white"
              style={{ width: `${progressPercent}%` }}
            />
            <span
              aria-hidden
              className="absolute top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow-md transition-transform group-hover/timeline:scale-125"
              style={{ left: `${progressPercent}%` }}
            />
          </div>

          <input
            type="range"
            min={0}
            max={safeDuration || 100}
            step={0.5}
            value={Math.min(currentTime, safeDuration || 100)}
            onChange={handleSeekInput}
            aria-label="Posición de reproducción"
            className="absolute inset-0 size-full cursor-pointer opacity-0"
          />
        </div>

        {/* Fila inferior en 3 columnas: izquierda (Episodios / Siguiente), centro (-10 Play +10), derecha (Volumen / Calidad / Fullscreen) */}
        <div className="grid grid-cols-3 items-center pt-0.5">
          <div className="flex items-center gap-3 sm:gap-5">
            <button
              type="button"
              onClick={onOpenEpisodes}
              className="inline-flex min-h-9 cursor-pointer items-center gap-2 text-xs font-medium text-white/85 transition-colors hover:text-white sm:text-sm"
            >
              <ListVideo aria-hidden strokeWidth={ICON_STROKE_WIDTH} className="size-4" />
              <span>Episodios</span>
            </button>

            {nextChapter !== null && (
              <Link
                href={`/series/${seriesSlug}/ver/${nextChapter}`}
                className="hidden items-center gap-1.5 text-xs font-medium text-white/75 transition-colors hover:text-white sm:inline-flex sm:text-sm"
              >
                <SkipForward aria-hidden strokeWidth={ICON_STROKE_WIDTH} className="size-3.5" />
                <span>Siguiente: Cap. {nextChapter}</span>
              </Link>
            )}
          </div>

          <div className="flex items-center justify-center gap-4 sm:gap-7">
            <button
              type="button"
              onClick={() => onSkipSeconds(-10)}
              aria-label="Retroceder 10 segundos"
              className="relative grid size-10 cursor-pointer place-items-center rounded-full text-white/90 transition-colors hover:bg-white/10 hover:text-white"
            >
              <RotateCcw aria-hidden strokeWidth={ICON_STROKE_WIDTH} className="size-5" />
              <span className="absolute text-[9px] font-bold">10</span>
            </button>

            <button
              type="button"
              onClick={onTogglePlay}
              aria-label={isPlaying ? "Pausar" : "Reproducir"}
              className="grid size-11 cursor-pointer place-items-center rounded-full text-white transition-transform hover:scale-110"
            >
              {isPlaying ? (
                <Pause aria-hidden strokeWidth={ICON_STROKE_WIDTH} className="size-7 fill-current" />
              ) : (
                <Play aria-hidden strokeWidth={ICON_STROKE_WIDTH} className="ml-0.5 size-7 fill-current" />
              )}
            </button>

            <button
              type="button"
              onClick={() => onSkipSeconds(10)}
              aria-label="Adelantar 10 segundos"
              className="relative grid size-10 cursor-pointer place-items-center rounded-full text-white/90 transition-colors hover:bg-white/10 hover:text-white"
            >
              <RotateCw aria-hidden strokeWidth={ICON_STROKE_WIDTH} className="size-5" />
              <span className="absolute text-[9px] font-bold">10</span>
            </button>
          </div>

          <div className="flex items-center justify-end gap-1.5 sm:gap-3">
            <div className="group/vol flex items-center gap-1.5">
              <button
                type="button"
                onClick={onToggleMute}
                aria-label={isMuted || volume === 0 ? "Activar sonido" : "Silenciar"}
                className="grid size-9 cursor-pointer place-items-center rounded-full text-white/90 transition-colors hover:bg-white/10 hover:text-white"
              >
                {isMuted || volume === 0 ? (
                  <VolumeX aria-hidden strokeWidth={ICON_STROKE_WIDTH} className="size-5" />
                ) : (
                  <Volume2 aria-hidden strokeWidth={ICON_STROKE_WIDTH} className="size-5" />
                )}
              </button>

              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={isMuted ? 0 : volume}
                onChange={handleVolumeInput}
                aria-label="Volumen"
                className="hidden h-1 w-16 cursor-pointer accent-white lg:block"
              />
            </div>

            <button
              type="button"
              onClick={onCycleSpeed}
              aria-label={`Velocidad de reproducción: ${playbackRate}x`}
              title={`Velocidad (${PLAYBACK_SPEEDS.join("x, ")}x)`}
              className="hidden min-h-8 cursor-pointer rounded-md px-2 py-1 font-mono text-xs font-medium text-white/85 transition-colors hover:bg-white/10 hover:text-white sm:inline-flex sm:items-center"
            >
              {playbackRate}x
            </button>

            {qualities.length > 0 && activeQualityName && (
              <div className="flex items-center gap-1.5">
                <span
                  aria-hidden
                  title={
                    stability === "good"
                      ? "Conexión estable"
                      : stability === "moderate"
                        ? "Conexión moderada"
                        : "Conexión lenta (calidad adaptada)"
                  }
                  className={`size-2 rounded-full ${
                    stability === "good"
                      ? "bg-success"
                      : stability === "moderate"
                        ? "bg-warning"
                        : "bg-danger"
                  }`}
                />
                <select
                  value={qualityMode}
                  onChange={handleQualitySelect}
                  aria-label="Calidad de video"
                  className="min-h-8 cursor-pointer rounded-md bg-transparent px-1.5 py-1 text-xs font-medium text-white/85 transition-colors hover:bg-white/10 hover:text-white focus:outline-none"
                >
                  <option value={AUTO_QUALITY_VALUE} className="bg-surface text-foreground">
                    Auto ({QUALITY_LABELS[activeQualityName] ?? activeQualityName.toUpperCase()})
                  </option>
                  {qualities.map((quality) => (
                    <option key={quality.name} value={quality.name} className="bg-surface text-foreground">
                      {QUALITY_LABELS[quality.name] ?? quality.name.toUpperCase()}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <button
              type="button"
              onClick={onToggleFullscreen}
              aria-label={isFullscreen ? "Salir de pantalla completa" : "Pantalla completa"}
              className="grid size-9 cursor-pointer place-items-center rounded-full text-white/90 transition-colors hover:bg-white/10 hover:text-white"
            >
              {isFullscreen ? (
                <Minimize aria-hidden strokeWidth={ICON_STROKE_WIDTH} className="size-5" />
              ) : (
                <Maximize aria-hidden strokeWidth={ICON_STROKE_WIDTH} className="size-5" />
              )}
            </button>
          </div>
        </div>
      </div>
    );
  },
);

SeriesPlayerControls.displayName = "SeriesPlayerControls";
