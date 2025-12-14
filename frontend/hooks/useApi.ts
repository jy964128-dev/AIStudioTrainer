/**
 * API 调用 Hook
 */

import { useState, useCallback } from 'react';
import { ErrorHandler, ErrorType } from '../utils/errorHandler';

interface UseApiOptions<T> {
  onSuccess?: (data: T) => void;
  onError?: (error: Error) => void;
}

export function useApi<T, P = any>(
  apiFunction: (params: P) => Promise<T>,
  options: UseApiOptions<T> = {}
) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { onSuccess, onError } = options;

  const execute = useCallback(
    async (params: P) => {
      setLoading(true);
      setError(null);

      try {
        const result = await apiFunction(params);
        setData(result);
        onSuccess?.(result);
        return result;
      } catch (err: any) {
        const appError = ErrorHandler.handleApiError(err);
        const errorMessage = ErrorHandler.getUserFriendlyMessage(appError);
        setError(errorMessage);
        onError?.(new Error(errorMessage));
        ErrorHandler.logError(appError);
        throw appError;
      } finally {
        setLoading(false);
      }
    },
    [apiFunction, onSuccess, onError]
  );

  const reset = useCallback(() => {
    setData(null);
    setError(null);
    setLoading(false);
  }, []);

  return { data, loading, error, execute, reset };
}


