"use client";

import {
  ArrowLeft,
  ChevronLeft,
  ExternalLink,
  LoaderCircle,
  Pause,
  Play,
  RotateCcw,
  TriangleAlert,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

import { SeriesEpisodeDrawer } from "@/app/components/series/SeriesEpisodeDrawer";
import { SeriesPlayerControls } from "@/app/components/series/SeriesPlayerControls";
import { useFullscreen } from "@/app/hooks/useFullscreen";
import { useIdleVisibility } from "@/app/hooks/useIdleVisibility";
import { useSeriesProgress } from "@/app/hooks/useSeriesProgress";
import { useSeriesStream } from "@/app/hooks/useSeriesStream";
import { useVideoVolume } from "@/app/hooks/useVideoVolume";
import type { Series, SeriesEpisode } from "@/app/types/series";
import { ICON_STROKE_WIDTH } from "@/app/utils/category-icons";
import { PLAYBACK_SPEEDS } from "@/app/utils/series";

interface SeriesPlayerViewProps {
  series: Series;
  episode: SeriesEpisode;
  previousChapter: number | null;
  nextChapter: number | null;
}

export const SeriesPlayerView = ({
  series,
  episode,
  previousChapter,
  nextChapter,
}: SeriesPlayerViewProps) => {
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const pendingResumeTimeRef = useRef<number | null>(null);
  const shouldAutoPlayOnSwitchRef = useRef(true);
  const lastReportedTimeRef = useRef(-1);
  const lastReportedBufferedRef = useRef(-1);

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isBuffering, setIsBuffering] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [bufferedTime, setBufferedTime] = useState(0);
  const [playbackRate, setPlaybackRate] = useState<number>(1);
  const [videoError, setVideoError] = useState<string | null>(null);

  const nextEpisodeUrl =
    nextChapter !== null
      ? (series.episodes.find((item) => item.chapter === nextChapter)?.url ?? null)
      : null;

  const {
    qualities,
    activeQuality,
    qualityMode,
    stability,
    selectQuality,
    reportBufferingStall,
    status,
    errorMessage,
    retry,
  } = useSeriesStream(episode.url, nextEpisodeUrl);
  const { volume, isMuted, setVolume, toggleMute } = useVideoVolume(videoRef);
  const { isFullscreen, toggleFullscreen } = useFullscreen(containerRef);
  const { isVisible, registerActivity } = useIdleVisibility(`${series.slug}:${episode.chapter}:${isPlaying}`);

  useSeriesProgress(series.slug, episode.chapter);

  const isHudVisible = isVisible || !isPlaying || isDrawerOpen || status !== "ready";

  const handleTogglePlay = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    registerActivity();
    if (video.paused) {
      video.play().catch(() => undefined);
    } else {
      video.pause();
    }
  }, [registerActivity]);

  const handleSeek = useCallback((time: number) => {
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = time;
    setCurrentTime(time);
  }, []);

  const handleSkipSeconds = useCallback(
    (delta: number) => {
      const video = videoRef.current;
      if (!video) return;
      registerActivity();
      const target = Math.max(0, Math.min(video.duration || 0, video.currentTime + delta));
      video.currentTime = target;
      setCurrentTime(target);
    },
    [registerActivity],
  );

  const handleCycleSpeed = useCallback(() => {
    registerActivity();
    const currentIndex = PLAYBACK_SPEEDS.indexOf(playbackRate as (typeof PLAYBACK_SPEEDS)[number]);
    const nextSpeed = PLAYBACK_SPEEDS[(currentIndex + 1) % PLAYBACK_SPEEDS.length];
    setPlaybackRate(nextSpeed);
    if (videoRef.current) {
      videoRef.current.playbackRate = nextSpeed;
    }
  }, [playbackRate, registerActivity]);

  const handleSelectQuality = useCallback(
    (qualityName: string) => {
      const video = videoRef.current;
      if (video) {
        pendingResumeTimeRef.current = video.currentTime;
        shouldAutoPlayOnSwitchRef.current = !video.paused;
      }
      selectQuality(qualityName);
    },
    [selectQuality],
  );

  const handleOpenDrawer = useCallback(() => setIsDrawerOpen(true), []);
  const handleCloseDrawer = useCallback(() => setIsDrawerOpen(false), []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "SELECT" || target.tagName === "TEXTAREA")) {
        return;
      }

      if (e.code === "Space" || e.key.toLowerCase() === "k") {
        e.preventDefault();
        handleTogglePlay();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        handleSkipSeconds(-10);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        handleSkipSeconds(10);
      } else if (e.key.toLowerCase() === "f") {
        e.preventDefault();
        toggleFullscreen();
      } else if (e.key.toLowerCase() === "m") {
        e.preventDefault();
        toggleMute();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleSkipSeconds, handleTogglePlay, toggleFullscreen, toggleMute]);

  const handleLoadedMetadata = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    setDuration(video.duration || 0);
    video.playbackRate = playbackRate;

    if (pendingResumeTimeRef.current !== null) {
      const resumeTime = pendingResumeTimeRef.current;
      video.currentTime = resumeTime;
      lastReportedTimeRef.current = resumeTime;
      setCurrentTime(resumeTime);
      pendingResumeTimeRef.current = null;
    }

    if (shouldAutoPlayOnSwitchRef.current) {
      video.play().catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "NotAllowedError") {
          video.muted = true;
          video.play().catch(() => undefined);
        }
      });
    }
    setIsBuffering(false);
    setVideoError(null);
  }, [playbackRate]);

  const handleTimeUpdate = useCallback(() => {
    const video = videoRef.current;
    if (!video || pendingResumeTimeRef.current !== null) return;

    if (Math.abs(video.currentTime - lastReportedTimeRef.current) >= 0.5) {
      lastReportedTimeRef.current = video.currentTime;
      setCurrentTime(video.currentTime);
    }

    if (video.buffered.length > 0) {
      const bufferedEnd = video.buffered.end(video.buffered.length - 1);
      if (Math.abs(bufferedEnd - lastReportedBufferedRef.current) >= 1) {
        lastReportedBufferedRef.current = bufferedEnd;
        setBufferedTime(bufferedEnd);
      }
    }
  }, []);

  const handleVideoEnded = useCallback(() => {
    setIsPlaying(false);
    if (nextChapter !== null) {
      router.push(`/series/${series.slug}/ver/${nextChapter}`);
    }
  }, [nextChapter, router, series.slug]);

  const handleWaiting = useCallback(() => {
    setIsBuffering(true);
    const video = videoRef.current;
    if (!video || video.paused) return;

    const didStepDown = reportBufferingStall();
    if (didStepDown) {
      pendingResumeTimeRef.current = video.currentTime;
      shouldAutoPlayOnSwitchRef.current = true;
    }
  }, [reportBufferingStall]);

  const activeError = errorMessage ?? videoError;

  return (
    <div
      ref={containerRef}
      onPointerMove={registerActivity}
      onPointerDown={registerActivity}
      className={`relative h-dvh w-full overflow-hidden bg-black text-foreground select-none ${
        isHudVisible ? "" : "cursor-none"
      }`}
    >
      <video
        ref={videoRef}
        src={activeQuality?.url}
        autoPlay
        playsInline
        preload="auto"
        onClick={handleTogglePlay}
        onDoubleClick={toggleFullscreen}
        onLoadedMetadata={handleLoadedMetadata}
        onTimeUpdate={handleTimeUpdate}
        onPlay={() => setIsPlaying(true)}
        onPlaying={() => {
          setIsPlaying(true);
          setIsBuffering(false);
        }}
        onPause={() => setIsPlaying(false)}
        onWaiting={handleWaiting}
        onCanPlay={() => setIsBuffering(false)}
        onEnded={handleVideoEnded}
        onError={() => {
          setIsBuffering(false);
          setVideoError("No se pudo reproducir el flujo de video en este navegador.");
        }}
        className="absolute inset-0 size-full cursor-pointer bg-black object-contain"
      />

      {(status === "loading" || (status === "ready" && isBuffering)) && !activeError && (
        <div role="status" className="pointer-events-none absolute inset-0 z-10 grid place-items-center bg-black/40">
          <div className="flex flex-col items-center gap-3 text-center">
            <LoaderCircle
              aria-hidden
              strokeWidth={ICON_STROKE_WIDTH}
              className="size-10 text-primary-text motion-safe:animate-spin"
            />
            {status === "loading" && (
              <p className="text-sm font-medium text-muted">
                Preparando <span className="text-foreground">{series.title}</span> · {episode.title}…
              </p>
            )}
          </div>
        </div>
      )}

      {status === "ready" && !isBuffering && !isPlaying && !activeError && (
        <button
          type="button"
          onClick={handleTogglePlay}
          aria-label="Reproducir episodio"
          className="absolute top-1/2 left-1/2 z-10 grid size-20 -translate-x-1/2 -translate-y-1/2 cursor-pointer place-items-center rounded-full bg-primary/90 text-white shadow-2xl transition-transform hover:scale-110"
        >
          {isPlaying ? (
            <Pause aria-hidden strokeWidth={ICON_STROKE_WIDTH} className="size-9 fill-current" />
          ) : (
            <Play aria-hidden strokeWidth={ICON_STROKE_WIDTH} className="ml-1 size-9 fill-current" />
          )}
        </button>
      )}

      {activeError && (
        <div role="alert" className="absolute inset-0 z-20 grid place-items-center bg-black/90 p-6">
          <div className="flex max-w-sm flex-col items-center gap-3 text-center">
            <span className="grid size-12 place-items-center rounded-full bg-warning/15">
              <TriangleAlert aria-hidden strokeWidth={ICON_STROKE_WIDTH} className="size-6 text-warning" />
            </span>
            <p className="font-semibold text-white">No se pudo reproducir el episodio</p>
            <p className="text-sm text-muted">{activeError}</p>
            <div className="mt-2 flex flex-wrap justify-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setVideoError(null);
                  retry();
                }}
                className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-xl bg-surface-raised px-4 text-sm font-medium text-white ring-1 ring-border hover:bg-surface-hover"
              >
                <RotateCcw aria-hidden strokeWidth={ICON_STROKE_WIDTH} className="size-4" />
                Reintentar
              </button>
              <a
                href={episode.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-white hover:bg-primary/90"
              >
                <ExternalLink aria-hidden strokeWidth={ICON_STROKE_WIDTH} className="size-4" />
                Abrir en OK.ru
              </a>
            </div>
          </div>
        </div>
      )}

      <header
        onMouseEnter={registerActivity}
        className={`absolute inset-x-0 top-0 z-30 flex items-center justify-between gap-3 bg-gradient-to-b from-black/95 via-black/65 to-transparent px-4 pt-3.5 pb-12 transition-all duration-300 sm:px-6 ${
          isHudVisible ? "translate-y-0 opacity-100" : "pointer-events-none -translate-y-3 opacity-0"
        }`}
      >
        <Link
          href="/series"
          aria-label={`Volver al catálogo de ${series.title}`}
          className="inline-flex min-h-10 shrink-0 items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-white ring-1 ring-white/15 backdrop-blur-md transition-colors hover:bg-white/20 sm:text-sm"
        >
          <ArrowLeft aria-hidden strokeWidth={ICON_STROKE_WIDTH} className="size-4" />
          <span className="hidden sm:inline">Volver a series</span>
        </Link>

        <div className="flex items-center gap-2">
          {previousChapter !== null && (
            <Link
              href={`/series/${series.slug}/ver/${previousChapter}`}
              aria-label={`Capítulo anterior (${previousChapter})`}
              className="inline-flex min-h-10 items-center gap-1 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-white ring-1 ring-white/15 backdrop-blur-md transition-colors hover:bg-white/20"
            >
              <ChevronLeft aria-hidden strokeWidth={ICON_STROKE_WIDTH} className="size-4" />
              <span className="hidden md:inline">Anterior</span>
            </Link>
          )}
        </div>
      </header>

      <footer
        onMouseEnter={registerActivity}
        className={`absolute inset-x-0 bottom-0 z-30 bg-gradient-to-t from-black/95 via-black/75 to-transparent px-4 pt-14 pb-4 transition-all duration-300 sm:px-6 ${
          isHudVisible ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-3 opacity-0"
        }`}
      >
        <SeriesPlayerControls
          title={`${series.title}: ${episode.title}`}
          isPlaying={isPlaying}
          currentTime={currentTime}
          duration={duration}
          bufferedTime={bufferedTime}
          volume={volume}
          isMuted={isMuted}
          playbackRate={playbackRate}
          isFullscreen={isFullscreen}
          qualities={qualities}
          qualityMode={qualityMode}
          activeQualityName={activeQuality?.name ?? null}
          stability={stability}
          seriesSlug={series.slug}
          nextChapter={nextChapter}
          onTogglePlay={handleTogglePlay}
          onSeek={handleSeek}
          onSkipSeconds={handleSkipSeconds}
          onVolumeChange={setVolume}
          onToggleMute={toggleMute}
          onCycleSpeed={handleCycleSpeed}
          onSelectQuality={handleSelectQuality}
          onOpenEpisodes={handleOpenDrawer}
          onToggleFullscreen={toggleFullscreen}
          onInteraction={registerActivity}
        />
      </footer>

      <SeriesEpisodeDrawer
        series={series}
        currentChapter={episode.chapter}
        isOpen={isDrawerOpen}
        onClose={handleCloseDrawer}
      />
    </div>
  );
};
