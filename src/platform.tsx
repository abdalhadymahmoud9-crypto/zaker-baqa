import React, { useCallback, useState } from 'react';

// Small local replacements for the app host primitives this UI was written
// against, so the app runs as a plain standalone site (and inside MSLM OS)
// without any private package.

export function FileCard({ children }: { children: React.ReactNode; lang?: string; dir?: string }) {
  return <>{children}</>;
}

export function FileRouter({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? fallback : (JSON.parse(raw) as T);
  } catch {
    return fallback;
  }
}

export function useLocalState<T>(key: string, initial: T): [T, (value: T) => void, { ready: boolean }] {
  const [value, setValue] = useState<T>(() => read(key, initial));
  const set = useCallback(
    (next: T) => {
      setValue(next);
      try {
        localStorage.setItem(key, JSON.stringify(next));
      } catch {
        /* private mode or full storage: keep working in memory */
      }
    },
    [key]
  );
  return [value, set, { ready: true }];
}
