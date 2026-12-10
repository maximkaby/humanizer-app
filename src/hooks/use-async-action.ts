import { useCallback, useRef, useState } from 'react';

/**
 * Runs an async request and keeps its state (loading / result / error).
 * Local screen state, so there is no reason to put it in Redux.
 */
export function useAsyncAction<TArgs extends unknown[], TResult>(
  fn: (...args: TArgs) => Promise<TResult>,
) {
  const [data, setData] = useState<TResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const requestId = useRef(0);

  const run = useCallback(
    async (...args: TArgs): Promise<TResult | null> => {
      const id = ++requestId.current;
      setLoading(true);
      setError(null);
      try {
        const result = await fn(...args);
        // A newer request or reset() happened meanwhile: drop the response,
        // so callers don't save it either
        if (id !== requestId.current) return null;
        setData(result);
        return result;
      } catch (e) {
        if (id === requestId.current) setError(e);
        return null;
      } finally {
        if (id === requestId.current) setLoading(false);
      }
    },
    [fn],
  );

  const reset = useCallback(() => {
    requestId.current++;
    setData(null);
    setError(null);
    setLoading(false);
  }, []);

  return { run, data, loading, error, reset };
}
