import { useCallback, useRef, useState } from 'react';

/**
 * Запускает асинхронный запрос и хранит его состояние (загрузка / результат / ошибка).
 * Локальное состояние экрана — в Redux его класть незачем.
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
        // Игнорируем ответ, если за это время запустили новый запрос
        if (id === requestId.current) setData(result);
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
