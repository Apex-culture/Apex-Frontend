import type { AxiosInstance } from 'axios';
import { z } from 'zod';
import {
  clearAuthTokens,
  getRefreshToken,
  setAuthTokens,
} from '../tokenStorage';
import { AppApiError, normalizeApiError } from './apiError';
import { parseApiEnvelope } from './apiSchemas';

const RefreshResponseSchema = z.object({
  accessToken: z.string().min(1),
  refreshToken: z.string().min(1),
});

type AuthExpiredListener = () => void | Promise<void>;

const authExpiredListeners = new Set<AuthExpiredListener>();
let activeRefreshPromise: Promise<string> | null = null;

/**
 * Subscribe to forced logout events when refresh token is invalid/expired.
 */
export function onAuthSessionExpired(listener: AuthExpiredListener): () => void {
  authExpiredListeners.add(listener);
  return () => {
    authExpiredListeners.delete(listener);
  };
}

async function notifyAuthSessionExpired(): Promise<void> {
  await clearAuthTokens();
  for (const listener of authExpiredListeners) {
    try {
      await listener();
    } catch {
      // Ignore listener errors so other listeners still run
    }
  }
}

/**
 * Single-flight refresh token manager.
 * Guarantees that concurrent 401 responses trigger at most ONE /auth/refresh call.
 */
export async function refreshAccessToken(
  client: AxiosInstance
): Promise<string> {
  if (activeRefreshPromise) {
    return activeRefreshPromise;
  }

  activeRefreshPromise = (async () => {
    const refreshToken = await getRefreshToken();
    if (!refreshToken) {
      await notifyAuthSessionExpired();
      throw new AppApiError({
        category: 'AUTHENTICATION_ERROR',
        code: 'REFRESH_TOKEN_MISSING',
        statusCode: 401,
        message: 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.',
        isRetryable: false,
      });
    }

    try {
      const response = await client.post(
        '/auth/refresh',
        { refreshToken },
        {
          skipAuth: true,
          skipRefresh: true,
        }
      );

      const envelope = parseApiEnvelope(response.data, RefreshResponseSchema);
      await setAuthTokens({
        accessToken: envelope.data.accessToken,
        refreshToken: envelope.data.refreshToken,
      });

      return envelope.data.accessToken;
    } catch (error) {
      await notifyAuthSessionExpired();
      const normalized = normalizeApiError(error);
      throw new AppApiError({
        category: 'AUTHENTICATION_ERROR',
        code: normalized.code,
        statusCode: normalized.statusCode ?? 401,
        message: 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.',
        isRetryable: false,
      });
    } finally {
      activeRefreshPromise = null;
    }
  })();

  return activeRefreshPromise;
}

/**
 * Resets internal refresh state (useful for unit tests).
 */
export function resetRefreshManager(): void {
  activeRefreshPromise = null;
}
