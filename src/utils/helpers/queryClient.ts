import { QueryClient } from "@tanstack/react-query";
import { getApiStatus } from "@/src/services/api/apiError";

/**
 * One more try for a timeout, a dropped connection or a 5xx. A 4xx answer will
 * not change on a second ask, so the screen shows it at once instead of
 * waiting another request.
 */
export const shouldRetryQuery = (failureCount: number, error: unknown) => {
  const status = getApiStatus(error);
  if (status !== undefined && status >= 400 && status < 500) return false;
  return failureCount < 1;
};

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: shouldRetryQuery,
      refetchOnWindowFocus: false,
      refetchOnReconnect: true,
      staleTime: 15000,
      gcTime: 10 * 60 * 1000,
    },
    mutations: {
      retry: 0,
    },
  },
});

export default function getQueryClient() {
  return queryClient;
}
