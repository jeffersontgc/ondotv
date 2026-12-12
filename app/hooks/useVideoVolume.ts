import { type RefObject, useCallback, useEffect, useState } from "react";

import { DEFAULT_VOLUME } from "@/app/utils/constants";

interface VolumeState {
  volume: number;
  isMuted: boolean;
}

/** Volumen controlado por la UI propia; se sincroniza con el <video> vía "volumechange". */
export const useVideoVolume = (videoRef: RefObject<HTMLVideoElement | null>) => {
  const [volumeState, setVolumeState] = useState<VolumeState>({ volume: DEFAULT_VOLUME, isMuted: false });

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const syncVolume = () => setVolumeState({ volume: video.volume, isMuted: video.muted });
    video.addEventListener("volumechange", syncVolume);
    // Dispara "volumechange", que alinea el estado con el elemento.
    video.volume = DEFAULT_VOLUME;
    return () => video.removeEventListener("volumechange", syncVolume);
  }, [videoRef]);

  const setVolume = useCallback(
    (volume: number) => {
      const video = videoRef.current;
      if (!video) return;
      video.volume = volume;
      video.muted = volume === 0;
    },
    [videoRef],
  );

  const toggleMute = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    if (video.muted && video.volume === 0) video.volume = DEFAULT_VOLUME;
    video.muted = !video.muted;
  }, [videoRef]);

  return { ...volumeState, setVolume, toggleMute };
};
