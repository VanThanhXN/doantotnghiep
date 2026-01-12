import { useState, useCallback, useRef, useEffect } from "react";

interface UseAsyncOptions<T, P extends any[] = any[]> {
  asyncFn: (...args: P) => Promise<T>;
  immediate?: boolean;
  onSuccess?: (data: T, ...args: P) => void;
  onError?: (error: Error, ...args: P) => void;
  throwOnError?: boolean;
}

interface UseAsyncReturn<T, P extends any[] = any[]> {
  data: T | null;
  loading: boolean;
  error: Error | null;
  execute: (...args: P) => Promise<T | undefined>;
  reset: () => void;
}

/**
 * Hook để xử lý async operations (CRUD operations)
 * @param options Configuration options
 * @returns Object chứa data, loading, error, execute, reset
 */
export const useAsync = <T, P extends any[] = any[]>({
  asyncFn,
  immediate = false,
  onSuccess,
  onError,
  throwOnError = false,
}: UseAsyncOptions<T, P>): UseAsyncReturn<T, P> => {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const isMountedRef = useRef(true);

  const execute = useCallback(
    async (...args: P): Promise<T | undefined> => {
      if (!isMountedRef.current) {
        return undefined;
      }

      setLoading(true);
      setError(null);

      try {
        const result = await asyncFn(...args);

        if (!isMountedRef.current) {
          return undefined;
        }

        setData(result);
        onSuccess?.(result, ...args);
        return result;
      } catch (err) {
        const errorObj = err instanceof Error ? err : new Error(String(err));

        if (!isMountedRef.current) {
          return undefined;
        }

        setError(errorObj);
        onError?.(errorObj, ...args);

        if (throwOnError) {
          throw errorObj;
        }

        return undefined;
      } finally {
        if (isMountedRef.current) {
          setLoading(false);
        }
      }
    },
    [asyncFn, onSuccess, onError, throwOnError]
  );

  const reset = useCallback(() => {
    setData(null);
    setError(null);
    setLoading(false);
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  return {
    data,
    loading,
    error,
    execute,
    reset,
  };
};
