import type { HlsConfig } from "hls.js";
import { type RefObject, useCallback, useEffect, useState } from "react";

import type { PlaybackStatus } from "@/app/types/channel";
import { PLAYBACK_TIMEOUT_MS } from "@/app/utils/constants";

interface PlaybackState {
  sourceId: string;
  status: PlaybackStatus;
  errorMessage: string | null;
}

const HLS_CONFIG: Partial<HlsConfig> = {
  enableWorker: true,
  lowLatencyMode: true,
  backBufferLength: 30,
  manifestLoadingMaxRetry: 2,
};

const HLS_MIME_TYPE = "application/vnd.apple.mpegurl";
const TIMEOUT_MESSAGE = "El canal no responde. Puede estar caído o fuera de horario.";
const UNSUPPORTED_MESSAGE = "Tu navegador no puede reproducir este tipo de transmisión.";
const PLAYER_LOAD_MESSAGE = "No se pudo cargar el reproductor. Revisa tu conexión.";

const getStreamErrorMessage = (streamUrl: string): string => {
  const isMixedContent = window.location.protocol === "https:" && streamUrl.startsWith("http:");
  return isMixedContent
    ? "Este canal transmite por HTTP y el navegador lo bloquea en sitios HTTPS."
    : "No se pudo conectar con la transmisión. Puede estar caída o bloqueada en tu región.";
};

/**
 * Reproduce un stream HLS sobre un único <video> que se reutiliza entre canales:
 * cambiar de canal solo destruye la instancia de hls.js, no el elemento.
 */
export const useHlsPlayer = (videoRef: RefObject<HTMLVideoElement | null>, streamUrl: string) => {
  const [attempt, setAttempt] = useState(0);
  const sourceId = `${streamUrl}#${attempt}`;
  const [playback, setPlayback] = useState<PlaybackState>({
    sourceId,
    status: "loading",
    errorMessage: null,
  });

  // Mientras el efecto del nuevo canal no reporte nada, el estado es "loading".
  const isCurrentSource = playback.sourceId === sourceId;

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    let isDisposed = false;
    let hasStarted = false;
    let hlsInstance: import("hls.js").default | null = null;

    const reportStatus = (status: PlaybackStatus, errorMessage: string | null = null) => {
      if (!isDisposed) setPlayback({ sourceId, status, errorMessage });
    };
    const failPlayback = (message: string) => {
      window.clearTimeout(timeoutId);
      reportStatus("error", message);
    };

    const handlePlaying = () => {
      hasStarted = true;
      window.clearTimeout(timeoutId);
      reportStatus("playing");
    };
    const handleWaiting = () => {
      if (hasStarted) reportStatus("buffering");
    };
    const handleNativeError = () => failPlayback(getStreamErrorMessage(streamUrl));

    const startPlayback = () => {
      video.play().catch((error: unknown) => {
        // Sin interacción previa el navegador bloquea el audio: reintentamos en silencio.
        if (error instanceof DOMException && error.name === "NotAllowedError") {
          video.muted = true;
          video.play().catch(() => failPlayback(UNSUPPORTED_MESSAGE));
        }
        // AbortError = el usuario cambió de canal antes de arrancar; no es un fallo.
      });
    };

    video.addEventListener("playing", handlePlaying);
    video.addEventListener("waiting", handleWaiting);
    const timeoutId = window.setTimeout(() => {
      if (!hasStarted) failPlayback(TIMEOUT_MESSAGE);
    }, PLAYBACK_TIMEOUT_MS);

    import("hls.js")
      .then(({ default: Hls }) => {
        if (isDisposed) return;

        if (Hls.isSupported()) {
          let hasRecoveredMedia = false;
          const hls = new Hls(HLS_CONFIG);
          hlsInstance = hls;
          hls.on(Hls.Events.MANIFEST_PARSED, startPlayback);
          hls.on(Hls.Events.ERROR, (_event, data) => {
            if (!data.fatal) return;
            if (data.type === Hls.ErrorTypes.MEDIA_ERROR && !hasRecoveredMedia) {
              hasRecoveredMedia = true;
              hls.recoverMediaError();
              return;
            }
            failPlayback(getStreamErrorMessage(streamUrl));
          });
          hls.loadSource(streamUrl);
          hls.attachMedia(video);
          return;
        }

        if (video.canPlayType(HLS_MIME_TYPE)) {
          video.addEventListener("error", handleNativeError);
          video.src = streamUrl;
          startPlayback();
          return;
        }

        failPlayback(UNSUPPORTED_MESSAGE);
      })
      .catch(() => failPlayback(PLAYER_LOAD_MESSAGE));

    return () => {
      isDisposed = true;
      window.clearTimeout(timeoutId);
      video.removeEventListener("playing", handlePlaying);
      video.removeEventListener("waiting", handleWaiting);
      video.removeEventListener("error", handleNativeError);
      hlsInstance?.destroy();
      video.removeAttribute("src");
      video.load();
    };
  }, [videoRef, sourceId, streamUrl]);

  const retry = useCallback(() => setAttempt((current) => current + 1), []);

  return {
    status: isCurrentSource ? playback.status : "loading",
    errorMessage: isCurrentSource ? playback.errorMessage : null,
    retry,
  };
};
