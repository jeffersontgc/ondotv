import { type MouseEvent, useRef } from "react";

import { ChannelInfoOverlay } from "@/app/components/channel-browser/ChannelInfoOverlay";
import { PlayerControlBar } from "@/app/components/channel-browser/PlayerControlBar";
import {
  PlayerBufferingIndicator,
  PlayerErrorOverlay,
  PlayerLoadingOverlay,
} from "@/app/components/channel-browser/PlayerOverlays";
import { useFullscreen } from "@/app/hooks/useFullscreen";
import { useHlsPlayer } from "@/app/hooks/useHlsPlayer";
import { useIdleVisibility } from "@/app/hooks/useIdleVisibility";
import { useVideoVolume } from "@/app/hooks/useVideoVolume";
import type { Channel } from "@/app/types/channel";

interface LivePlayerProps {
  channel: Channel;
  onPrevious: () => void;
  onNext: () => void;
}

// El menú contextual del navegador ofrece "Mostrar controles", que permitiría retroceder.
const preventContextMenu = (e: MouseEvent) => e.preventDefault();

export const LivePlayer = ({ channel, onPrevious, onNext }: LivePlayerProps) => {
  const containerRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const { status, errorMessage, retry } = useHlsPlayer(videoRef, channel.streamUrl);
  const { volume, isMuted, setVolume, toggleMute } = useVideoVolume(videoRef);
  const { isFullscreen, toggleFullscreen } = useFullscreen(containerRef);
  const { isVisible, registerActivity, hideNow } = useIdleVisibility(`${channel.key}:${status === "playing"}`);

  // Mientras no hay imagen la info se queda fija; reproduciendo, se oculta sola.
  const isChromeVisible = isVisible || status !== "playing";

  return (
    <section
      ref={containerRef}
      aria-label={`Reproductor de ${channel.name}`}
      onPointerMove={registerActivity}
      onPointerDown={registerActivity}
      onPointerLeave={hideNow}
      onFocus={registerActivity}
      onContextMenu={preventContextMenu}
      className={`relative aspect-video w-full shrink-0 overflow-hidden bg-black lg:aspect-auto lg:h-[calc(100dvh-3.5rem)] ${
        isChromeVisible ? "" : "cursor-none"
      }`}
    >
      <video
        ref={videoRef}
        playsInline
        disablePictureInPicture
        aria-label={`Transmisión en vivo de ${channel.name}`}
        className="size-full bg-black object-contain"
      />

      {status === "loading" && <PlayerLoadingOverlay channel={channel} />}
      {status === "buffering" && <PlayerBufferingIndicator />}
      {status === "error" && errorMessage && (
        <PlayerErrorOverlay message={errorMessage} onRetry={retry} onSkip={onNext} />
      )}

      <div
        className={`transition-opacity duration-300 focus-within:opacity-100 ${
          isChromeVisible ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      >
        <ChannelInfoOverlay channel={channel} isLive={status === "playing"} />
        <PlayerControlBar
          volume={volume}
          isMuted={isMuted}
          isFullscreen={isFullscreen}
          onVolumeChange={setVolume}
          onToggleMute={toggleMute}
          onToggleFullscreen={toggleFullscreen}
          onPrevious={onPrevious}
          onNext={onNext}
        />
      </div>
    </section>
  );
};
