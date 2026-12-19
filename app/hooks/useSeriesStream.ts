"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { extractOkRuVideoId } from "@/app/utils/series";

export interface StreamQuality {
  name: string;
  url: string;
}

export const AUTO_QUALITY_VALUE = "auto";
type StreamStatus = "loading" | "ready" | "error";
export type NetworkStability = "good" | "moderate" | "poor";

interface StreamState {
  url: string;
  qualities: StreamQuality[];
  errorMessage: string | null;
}

interface CachedStreamEntry {
  qualities: StreamQuality[];
  expiresAt: number;
}

interface NetworkInformationLike extends EventTarget {
  effectiveType?: "slow-2g" | "2g" | "3g" | "4g";
  downlink?: number;
  saveData?: boolean;
}

const QUALITY_RANK_HIGH_TO_LOW = ["ultra", "quad", "full", "hd", "sd", "low", "lowest", "mobile"] as const;
const STALL_WINDOW_MS = 20_000;
const STALL_THRESHOLD_COUNT = 2;
const STREAM_CACHE_TTL_MS = 5 * 60 * 1000;

const streamMemoryCache = new Map<string, CachedStreamEntry>();

const getNavigatorConnection = (): NetworkInformationLike | null => {
  if (typeof navigator === "undefined") return null;
  const nav = navigator as Navigator & { connection?: NetworkInformationLike };
  return nav.connection ?? null;
};

const getInitialStability = (): NetworkStability => {
  const conn = getNavigatorConnection();
  if (!conn) return "good";
  if (conn.saveData || conn.effectiveType === "slow-2g" || conn.effectiveType === "2g") {
    return "poor";
  }
  if (conn.effectiveType === "3g" || (typeof conn.downlink === "number" && conn.downlink < 3)) {
    return "moderate";
  }
  if (typeof conn.downlink === "number" && conn.downlink < 1.2) {
    return "poor";
  }
  return "good";
};

const sortQualitiesHighToLow = (qualities: readonly StreamQuality[]): StreamQuality[] =>
  [...qualities].sort((a, b) => {
    const indexA = QUALITY_RANK_HIGH_TO_LOW.indexOf(a.name as (typeof QUALITY_RANK_HIGH_TO_LOW)[number]);
    const indexB = QUALITY_RANK_HIGH_TO_LOW.indexOf(b.name as (typeof QUALITY_RANK_HIGH_TO_LOW)[number]);
    const rankA = indexA === -1 ? 999 : indexA;
    const rankB = indexB === -1 ? 999 : indexB;
    return rankA - rankB;
  });

const pickQualityByStability = (
  sortedQualities: readonly StreamQuality[],
  stability: NetworkStability,
): StreamQuality | null => {
  if (sortedQualities.length === 0) return null;

  const preferredOrder =
    stability === "poor"
      ? ["low", "sd", "lowest", "hd", "mobile", "full"]
      : stability === "moderate"
        ? ["sd", "hd", "low", "full"]
        : ["full", "hd", "sd", "low"];

  for (const name of preferredOrder) {
    const match = sortedQualities.find((item) => item.name === name);
    if (match) return match;
  }
  return sortedQualities[0] ?? null;
};

const fetchAndCacheStream = async (videoId: string, signal?: AbortSignal): Promise<StreamQuality[]> => {
  const cached = streamMemoryCache.get(videoId);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.qualities;
  }

  const response = await fetch(`/api/series/stream?videoId=${encodeURIComponent(videoId)}`, {
    signal,
  });
  const data = (await response.json()) as {
    videos?: StreamQuality[];
    error?: string;
  };

  if (!response.ok || !data.videos || data.videos.length === 0) {
    throw new Error(data.error || "No se pudo cargar el video.");
  }

  const sorted = sortQualitiesHighToLow(data.videos);
  streamMemoryCache.set(videoId, {
    qualities: sorted,
    expiresAt: Date.now() + STREAM_CACHE_TTL_MS,
  });
  return sorted;
};

export const useSeriesStream = (episodeUrl: string, nextEpisodeUrl?: string | null) => {
  const videoId = extractOkRuVideoId(episodeUrl);
  const [streamState, setStreamState] = useState<StreamState | null>(null);
  const [qualityMode, setQualityMode] = useState<string>(AUTO_QUALITY_VALUE);
  const [autoQualityName, setAutoQualityName] = useState<string | null>(null);
  const [stability, setStability] = useState<NetworkStability>(getInitialStability);
  const [retryToken, setRetryToken] = useState(0);

  const stallTimestampsRef = useRef<number[]>([]);

  useEffect(() => {
    if (!videoId) return;

    const controller = new AbortController();

    const loadStream = async () => {
      try {
        const sorted = await fetchAndCacheStream(videoId, controller.signal);
        const initialStability = getInitialStability();
        const initialPick = pickQualityByStability(sorted, initialStability);

        stallTimestampsRef.current = [];
        setStability(initialStability);
        setAutoQualityName(initialPick?.name ?? null);
        setStreamState({
          url: episodeUrl,
          qualities: sorted,
          errorMessage: null,
        });

        // Precarga en segundo plano el siguiente capítulo para reproducción instantánea al avanzar.
        if (nextEpisodeUrl) {
          const nextId = extractOkRuVideoId(nextEpisodeUrl);
          if (nextId && !streamMemoryCache.has(nextId)) {
            void fetchAndCacheStream(nextId, controller.signal).catch(() => undefined);
          }
        }
      } catch (err) {
        if (controller.signal.aborted) return;
        setStreamState({
          url: episodeUrl,
          qualities: [],
          errorMessage: err instanceof Error ? err.message : "Error al cargar el episodio.",
        });
      }
    };

    void loadStream();

    return () => controller.abort();
  }, [episodeUrl, nextEpisodeUrl, videoId, retryToken]);

  // Escucha cambios en la red (Wi-Fi -> 3G/4G, ahorro de datos) cuando el navegador lo soporta.
  useEffect(() => {
    const conn = getNavigatorConnection();
    if (!conn) return;

    const handleConnectionChange = () => {
      const nextStability = getInitialStability();
      setStability(nextStability);
      if (qualityMode === AUTO_QUALITY_VALUE && streamState?.url === episodeUrl) {
        const recommended = pickQualityByStability(streamState.qualities, nextStability);
        if (recommended) {
          setAutoQualityName(recommended.name);
        }
      }
    };

    conn.addEventListener("change", handleConnectionChange);
    return () => conn.removeEventListener("change", handleConnectionChange);
  }, [episodeUrl, qualityMode, streamState]);

  const reportBufferingStall = useCallback((): boolean => {
    if (qualityMode !== AUTO_QUALITY_VALUE || streamState?.url !== episodeUrl) return false;

    const now = Date.now();
    const recent = stallTimestampsRef.current.filter((ts) => now - ts < STALL_WINDOW_MS);
    recent.push(now);
    stallTimestampsRef.current = recent;

    if (recent.length < STALL_THRESHOLD_COUNT) return false;

    const currentIndex = streamState.qualities.findIndex((q) => q.name === autoQualityName);
    if (currentIndex === -1 || currentIndex >= streamState.qualities.length - 1) return false;

    const lowerQuality = streamState.qualities[currentIndex + 1];
    stallTimestampsRef.current = [];
    setStability(currentIndex + 1 >= streamState.qualities.length - 2 ? "poor" : "moderate");
    setAutoQualityName(lowerQuality.name);
    return true;
  }, [autoQualityName, episodeUrl, qualityMode, streamState]);

  const retry = useCallback(() => {
    if (videoId) {
      streamMemoryCache.delete(videoId);
    }
    setStreamState(null);
    setRetryToken((prev) => prev + 1);
  }, [videoId]);

  if (!videoId) {
    return {
      qualities: [] as StreamQuality[],
      activeQuality: null,
      qualityMode,
      stability,
      selectQuality: setQualityMode,
      reportBufferingStall,
      status: "error" as StreamStatus,
      errorMessage: "URL de episodio no válida.",
      retry,
    };
  }

  const isCurrent = streamState?.url === episodeUrl;
  const qualities = isCurrent ? streamState.qualities : [];
  const errorMessage = isCurrent ? streamState.errorMessage : null;
  const status: StreamStatus = !isCurrent ? "loading" : errorMessage ? "error" : "ready";

  const resolvedName = qualityMode === AUTO_QUALITY_VALUE ? autoQualityName : qualityMode;
  const activeQuality = qualities.find((item) => item.name === resolvedName) ?? qualities[0] ?? null;

  return {
    qualities,
    activeQuality,
    qualityMode,
    stability,
    selectQuality: setQualityMode,
    reportBufferingStall,
    status,
    errorMessage,
    retry,
  };
};
