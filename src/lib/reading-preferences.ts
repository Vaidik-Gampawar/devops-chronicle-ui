import { useEffect, useState } from "react";
export const PREFERENCES_KEY = "commityard-reading-preferences-v1";
export interface ReadingPreferences {
  size: 16 | 18 | 20;
  focus: boolean;
}
export function readPreferences(): ReadingPreferences {
  try {
    const value = JSON.parse(localStorage.getItem(PREFERENCES_KEY) || "{}");
    return {
      size: [16, 18, 20].includes(value?.size) ? value.size : 18,
      focus: value?.focus === true,
    };
  } catch {
    return { size: 18, focus: false };
  }
}
export function useReadingPreferences() {
  const [preferences, setPreferences] = useState(readPreferences);
  useEffect(() => {
    const refresh = () => setPreferences(readPreferences());
    window.addEventListener("storage", refresh);
    return () => window.removeEventListener("storage", refresh);
  }, []);
  function update(next: Partial<ReadingPreferences>) {
    setPreferences((current) => {
      const value = { ...current, ...next };
      try {
        localStorage.setItem(PREFERENCES_KEY, JSON.stringify(value));
      } catch {
        /* Preferences still work for this visit. */
      }
      return value;
    });
  }
  useEffect(() => {
    if (!preferences.focus) return;
    const exit = (event: KeyboardEvent) => {
      if (event.key === "Escape") update({ focus: false });
    };
    window.addEventListener("keydown", exit);
    return () => window.removeEventListener("keydown", exit);
  }, [preferences.focus]);
  return { preferences, update };
}
