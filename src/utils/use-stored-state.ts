import { useCallback, useMemo, useSyncExternalStore } from 'react';

// The current JSON of each key. This is kept in memory so the app still works
// when localStorage is unavailable.
const items = new Map<string, string | null>();
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
}

function readItem(key: string): string | null {
  const cachedItem = items.get(key);

  if (typeof cachedItem !== 'undefined') {
    return cachedItem;
  }

  let item: string | null = null;

  try {
    item = localStorage.getItem(key);
  } catch {
    // Storage is unavailable, so start with nothing saved.
  }

  items.set(key, item);

  return item;
}

function writeItem(key: string, item: string) {
  items.set(key, item);

  try {
    localStorage.setItem(key, item);
  } catch {
    // Not being able to save shouldn't break the app.
  }

  listeners.forEach((listener) => {
    listener();
  });
}

function parseItem<T>(item: string | null, initialValue: T): T {
  if (item === null) {
    return initialValue;
  }

  try {
    return (JSON.parse(item) as T | null) ?? initialValue;
  } catch {
    // There is invalid data in the storage.
    return initialValue;
  }
}

/**
 * The same as useState, but the value is saved to localStorage under `key`.
 *
 * The server can't read localStorage, so the page is prerendered and hydrated
 * with `initialValue`, then React switches to the saved value.
 */
export function useStoredState<T>(key: string, initialValue: T) {
  const item = useSyncExternalStore(
    subscribe,
    () => readItem(key),
    () => null
  );
  const value = useMemo(() => parseItem(item, initialValue), [item, initialValue]);
  const setValue = useCallback(
    (newValue: T) => {
      writeItem(key, JSON.stringify(newValue));
    },
    [key]
  );

  return [value, setValue] as const;
}
