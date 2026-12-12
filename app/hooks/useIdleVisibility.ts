import { useCallback, useEffect, useRef, useState } from "react";

import { PLAYER_CHROME_IDLE_MS } from "@/app/utils/constants";

interface VisibilityState {
  resetKey: string;
  isVisible: boolean;
}

/**
 * Visible mientras hay actividad del puntero y se oculta tras un rato sin moverse.
 * Cada vez que cambia `resetKey` (otro canal, empieza a reproducir) vuelve a mostrarse.
 */
export const useIdleVisibility = (resetKey: string) => {
  const [visibility, setVisibility] = useState<VisibilityState>({ resetKey, isVisible: true });
  const hideTimeoutRef = useRef<number | undefined>(undefined);

  const scheduleHide = useCallback((key: string) => {
    window.clearTimeout(hideTimeoutRef.current);
    hideTimeoutRef.current = window.setTimeout(
      () => setVisibility({ resetKey: key, isVisible: false }),
      PLAYER_CHROME_IDLE_MS,
    );
  }, []);

  useEffect(() => {
    scheduleHide(resetKey);
    return () => window.clearTimeout(hideTimeoutRef.current);
  }, [resetKey, scheduleHide]);

  const registerActivity = useCallback(() => {
    setVisibility({ resetKey, isVisible: true });
    scheduleHide(resetKey);
  }, [resetKey, scheduleHide]);

  const hideNow = useCallback(() => {
    window.clearTimeout(hideTimeoutRef.current);
    setVisibility({ resetKey, isVisible: false });
  }, [resetKey]);

  return {
    isVisible: visibility.resetKey !== resetKey || visibility.isVisible,
    registerActivity,
    hideNow,
  };
};
