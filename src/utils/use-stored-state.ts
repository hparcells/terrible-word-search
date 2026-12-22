import { useEffect, useState } from 'react';

function readStoredValue<T>(key: string, initialValue: T): T {
  try {
    const item = localStorage.getItem(key);

    return (item && JSON.parse(item)) || initialValue;
  }catch(error) {
    // Storage is unavailable or has invalid data in it.
    return initialValue;
  }
}

/**
 * The same as useState, but the value is saved to localStorage under `key`.
 */
export function useStoredState<T>(key: string, initialValue: T) {
  const [value, setValue] = useState<T>(() => readStoredValue(key, initialValue));

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    }catch(error) {
      // Not being able to save shouldn't break the app.
    }
  }, [key, value]);

  return [value, setValue] as const;
}
