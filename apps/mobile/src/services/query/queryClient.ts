import { QueryClient } from '@tanstack/react-query';
import { isAppApiError, normalizeApiError } from '../http/apiError';

const MAX_QUERY_RETRIES = 2;

const NON_RETRYABLE_CATEGORIES = new Set([
  'AUTHENTICATION_ERROR',
  'AUTHORIZATION_ERROR',
  'VALIDATION_ERROR',
  'UNKNOWN_ERROR',
]);

/**
 * Determines whether TanStack Query should retry a failed query.
 * Never retries Authentication (401), Authorization (403), or Validation (400/422) errors.
 */
export function shouldRetryQuery(failureCount: number, error: unknown): boolean {
  if (failureCount >= MAX_QUERY_RETRIES) {
    return false;
  }

  const appError = isAppApiError(error) ? error : normalizeApiError(error);

  if (NON_RETRYABLE_CATEGORIES.has(appError.category)) {
    return false;
  }

  return appError.isRetryable;
}

export function createAppQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: shouldRetryQuery,
        staleTime: 60 * 1000, // 1 minute
        gcTime: 5 * 60 * 1000, // 5 minutes
        refetchOnWindowFocus: false,
        refetchOnReconnect: true,
      },
      mutations: {
        retry: false,
      },
    },
  });
}

/**
 * Shared QueryClient instance for the mobile application.
 */
export const appQueryClient = createAppQueryClient();
