import { type RefObject, useCallback, useEffect, useState } from "react";

/** Pantalla completa sobre el contenedor (no el <video>) para conservar la UI propia encima. */
export const useFullscreen = (containerRef: RefObject<HTMLElement | null>) => {
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    const syncFullscreen = () => setIsFullscreen(document.fullscreenElement === containerRef.current);
    document.addEventListener("fullscreenchange", syncFullscreen);
    return () => document.removeEventListener("fullscreenchange", syncFullscreen);
  }, [containerRef]);

  const toggleFullscreen = useCallback(() => {
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => undefined);
      return;
    }
    // Si el navegador lo rechaza (p. ej. iframe sin permiso) simplemente no entra en pantalla completa.
    containerRef.current?.requestFullscreen().catch(() => undefined);
  }, [containerRef]);

  return { isFullscreen, toggleFullscreen };
};
