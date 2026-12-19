"use client";

import { useEffect, useState } from "react";

export const DEFAULT_DEBOUNCE_MS = 500;

export const useDebounce = <T>(value: T, delayMs = DEFAULT_DEBOUNCE_MS): T => {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const timerId = window.setTimeout(() => {
      setDebouncedValue(value);
    }, delayMs);

    return () => window.clearTimeout(timerId);
  }, [value, delayMs]);

  return debouncedValue;
};
