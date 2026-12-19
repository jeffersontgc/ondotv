"use client";

import { useEffect, useSyncExternalStore } from "react";

import { getSeriesProgressStorageKey } from "@/app/utils/series";

const PROGRESS_CHANGE_EVENT = "ondo:series-progress-change";

const subscribeToProgress = (callback: () => void) => {
  window.addEventListener("storage", callback);
  window.addEventListener(PROGRESS_CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(PROGRESS_CHANGE_EVENT, callback);
  };
};

const getServerProgressSnapshot = (): number | null => null;

const readStoredChapter = (slug: string): number | null => {
  if (typeof window === "undefined" || !slug) return null;
  try {
    const savedValue = window.localStorage.getItem(getSeriesProgressStorageKey(slug));
    const parsed = savedValue ? Number.parseInt(savedValue, 10) : Number.NaN;
    return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
  } catch {
    return null;
  }
};

export const useSeriesProgress = (slug: string, currentChapter?: number): number | null => {
  useEffect(() => {
    if (!slug || typeof currentChapter !== "number" || currentChapter <= 0) return;
    try {
      window.localStorage.setItem(getSeriesProgressStorageKey(slug), String(currentChapter));
      window.dispatchEvent(new Event(PROGRESS_CHANGE_EVENT));
    } catch {
      // Ignoramos errores de almacenamiento en modo privado o cuota llena.
    }
  }, [slug, currentChapter]);

  return useSyncExternalStore(
    subscribeToProgress,
    () => readStoredChapter(slug),
    getServerProgressSnapshot,
  );
};
