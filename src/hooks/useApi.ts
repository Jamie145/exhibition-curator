import { useState, useCallback } from 'react';
import type { ApiResponse } from '../types/artwork';

export function useApi<T>() {
  const [state, setState] = useState<ApiResponse<T>>({
    data: undefined,
    error: undefined,
    loading: false,
  });

  const execute = useCallback(async (apiCall: () => Promise<T>) => {
    setState({ data: undefined, error: undefined, loading: true });
    
    try {
      const data = await apiCall();
      setState({ data, error: undefined, loading: false });
      return data;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
      setState({ data: undefined, error: errorMessage, loading: false });
      throw error;
    }
  }, []);

  const reset = useCallback(() => {
    setState({ data: undefined, error: undefined, loading: false });
  }, []);

  return {
    ...state,
    execute,
    reset,
  };
}
