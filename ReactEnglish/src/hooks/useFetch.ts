import { useState, useEffect, useRef, useCallback } from "react";

interface UseFetchOptions<T> {
  fetchFn: () => Promise<T>;
  enabled?: boolean;
  onSuccess?: (data: T) => void;
  onError?: (error: Error) => void;
  refetchInterval?: number; // Auto refetch sau mỗi N milliseconds
  debounceMs?: number; // Debounce time giữa các request
}

interface UseFetchReturn<T> {
  data: T | null;
  loading: boolean;
  error: Error | null;
  refetch: () => Promise<void>;
  reset: () => void;
}

/**
 * Hook để fetch data với loading và error states
 * @param options Configuration options
 * @returns Object chứa data, loading, error, refetch, reset
 */
export const useFetch = <T>({
  fetchFn,
  enabled = true,
  onSuccess,
  onError,
  refetchInterval,
  debounceMs = 2000,
}: UseFetchOptions<T>): UseFetchReturn<T> => {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const lastFetchTime = useRef<number>(0);
  const intervalRef = useRef<number | null>(null);

  const fetchData = useCallback(
    async (skipDebounce = false) => {
      // Debounce check
      if (!skipDebounce && debounceMs > 0) {
        const now = Date.now();
        const timeSinceLastFetch = now - lastFetchTime.current;
        if (timeSinceLastFetch < debounceMs) {
          return;
        }
        lastFetchTime.current = now;
      }

      try {
        setLoading(true);
        setError(null);
        const result = await fetchFn();
        setData(result);
        onSuccess?.(result);
      } catch (err) {
        const error = err instanceof Error ? err : new Error(String(err));
        setError(error);
        onError?.(error);
      } finally {
        setLoading(false);
      }
    },
    [fetchFn, onSuccess, onError, debounceMs]
  );

  const refetch = useCallback(() => fetchData(true), [fetchData]);

  const reset = useCallback(() => {
    setData(null);
    setError(null);
    setLoading(false);
    lastFetchTime.current = 0;
  }, []);

  // Initial fetch
  useEffect(() => {
    if (enabled) {
      fetchData();
    }
  }, [enabled, fetchData]);

  // Auto refetch interval
  useEffect(() => {
    if (refetchInterval && refetchInterval > 0 && enabled) {
      intervalRef.current = window.setInterval(() => {
        fetchData(true);
      }, refetchInterval);

      return () => {
        if (intervalRef.current) {
          clearInterval(intervalRef.current);
        }
      };
    }
  }, [refetchInterval, enabled, fetchData]);

  return {
    data,
    loading,
    error,
    refetch,
    reset,
  };
};
