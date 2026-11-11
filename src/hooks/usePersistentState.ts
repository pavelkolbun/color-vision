import { useEffect, useState } from 'react';

// SSR-safe state backed by localStorage: the server and the first client render use
// `initial`, then the saved value is loaded after mount. Writes start only after that
// load, so the defaults never overwrite what the user has stored.
export function usePersistentState<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(initial);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(key);
      if (saved !== null) setValue(JSON.parse(saved));
    } catch {
      // Corrupted or unavailable storage: keep the default.
    }
    setLoaded(true);
  }, [key]);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Storage full or blocked: state still works in memory.
    }
  }, [key, value, loaded]);

  return [value, setValue] as const;
}
