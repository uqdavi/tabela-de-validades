import { useEffect, useState } from 'react';
export function useLocalStorage<T>(key: string, fallback: () => T, validate: (value: unknown) => value is T) {
  const [value, setValue] = useState<T>(fallback);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    try {
      const raw = localStorage.getItem(key);
      if (raw !== null) {
        const parsed: unknown = JSON.parse(raw);
        if (validate(parsed)) setValue(parsed);
      }
    } catch { /* A damaged or unavailable store falls back to the initial state. */ }
    setLoaded(true);
  }, [key]);
  useEffect(() => {
    if (!loaded) return;
    try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* Private mode or quota limits must not break the editor. */ }
  }, [key, value, loaded]);
  return [value, setValue, loaded] as const;
}