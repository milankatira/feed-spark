import { useCallback, useEffect, useRef, useState } from 'react';

interface Result<T> {
  key: string;
  attempt: number;
  data?: T;
  failed: boolean;
}

/**
 * Loads data whenever `key` changes and ignores responses that arrive after a
 * newer request started. Pass a null key to wait. `latest` keeps the previous
 * data while the next request is loading.
 */
export function useAsyncData<T>(key: string | null, load: () => Promise<T>) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<Result<T> | null>(null);
  const [latest, setLatest] = useState<T>();

  const loadRef = useRef(load);
  useEffect(() => {
    loadRef.current = load;
  });

  useEffect(() => {
    if (key === null) return;
    let stale = false;

    loadRef
      .current()
      .then((data) => {
        if (stale) return;
        setResult({ key, attempt, data, failed: false });
        setLatest(data);
      })
      .catch((error) => {
        if (stale) return;
        console.error(error);
        setResult({ key, attempt, failed: true });
      });

    return () => {
      stale = true;
    };
  }, [key, attempt]);

  const current =
    result && result.key === key && result.attempt === attempt ? result : null;

  const retry = useCallback(() => setAttempt((n) => n + 1), []);

  return {
    data: current?.data,
    latest,
    failed: current?.failed ?? false,
    loading: current === null,
    retry,
  };
}
