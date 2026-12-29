import { AxiosError, AxiosHeaders, type InternalAxiosRequestConfig } from 'axios';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const secureStoreMemory = new Map<string, string>();

vi.mock('react-native', () => ({
  Platform: { OS: 'ios' },
}));

vi.mock('expo-constants', () => ({
  default: { expoConfig: { hostUri: '' } },
}));

vi.mock('expo-secure-store', () => ({
  getItemAsync: vi.fn(async (key: string) => secureStoreMemory.get(key) ?? null),
  setItemAsync: vi.fn(async (key: string, val: string) => {
    secureStoreMemory.set(key, val);
  }),
  deleteItemAsync: vi.fn(async (key: string) => {
    secureStoreMemory.delete(key);
  }),
}));

import { AuthService } from '../../api/auth.service';
import { VillageService } from '../../api/village.service';
import { UserService } from '../../api/user.service';
import { shouldRetryQuery } from '../../query/queryClient';
import {
  clearAuthTokens,
  getAccessToken,
  getRefreshToken,
  setAuthTokens,
} from '../../tokenStorage';
import { AppApiError, isAppApiError } from '../apiError';
import { httpClient, requestData, requestEnvelope } from '../httpClient';
import { onAuthSessionExpired, resetRefreshManager } from '../refreshManager';

function makeAxiosResponse(
  config: InternalAxiosRequestConfig,
  status: number,
  data: unknown
) {
  return {
    data,
    status,
    statusText: String(status),
    headers: {},
    config,
  };
}

function makeAxiosHttpError(
  config: InternalAxiosRequestConfig,
  status: number,
  data: unknown
) {
  return new AxiosError(
    `Request failed with status code ${status}`,
    AxiosError.ERR_BAD_REQUEST,
    config,
    {},
    makeAxiosResponse(config, status, data)
  );
}

describe('FE-HTTP: HttpClient, Auth Refresh, Error Handling & Services', () => {
  beforeEach(async () => {
    secureStoreMemory.clear();
    resetRefreshManager();
    await clearAuthTokens();
    vi.clearAllMocks();
  });

  it('1. API Success: unwraps NestJS TransformResponseInterceptor envelope', async () => {
    httpClient.defaults.adapter = async (config) =>
      makeAxiosResponse(config, 200, {
        success: true,
        statusCode: 200,
        message: 'Success',
        data: [{ id: 'v1', name: 'Làng gốm Bát Tràng', slug: 'bat-trang' }],
        timestamp: '2026-12-23T00:00:00.000Z',
        path: '/api/v1/villages',
      });

    const result = await VillageService.getVillages();
    expect(result.items).toHaveLength(1);
    expect(result.items[0].slug).toBe('bat-trang');
  });

  it('2. API Error: normalizes 400/422 Validation, 403 Forbidden, and 500 without leaking stack traces', async () => {
    httpClient.defaults.adapter = async (config) => {
      throw makeAxiosHttpError(config, 400, {
        success: false,
        statusCode: 400,
        error: 'BadRequestException',
        message: ['email must be an email', 'password is too short'],
      });
    };

    await expect(
      requestData({ url: '/auth/register', method: 'POST', skipAuth: true })
    ).rejects.toMatchObject({
      category: 'VALIDATION_ERROR',
      statusCode: 400,
      message: 'email must be an email',
      details: ['email must be an email', 'password is too short'],
      isRetryable: false,
    });

    httpClient.defaults.adapter = async (config) => {
      throw makeAxiosHttpError(config, 403, {
        success: false,
        statusCode: 403,
        message: 'Forbidden resource',
      });
    };

    await expect(requestData({ url: '/users', method: 'GET' })).rejects.toMatchObject({
      category: 'AUTHORIZATION_ERROR',
      statusCode: 403,
      isRetryable: false,
    });

    httpClient.defaults.adapter = async (config) => {
      throw makeAxiosHttpError(config, 500, {
        success: false,
        statusCode: 500,
        message: 'PrismaClientKnownRequestError: SELECT * FROM users\n at line 42',
      });
    };

    try {
      await requestData({ url: '/villages', method: 'GET' });
      expect.unreachable('Should have thrown');
    } catch (err) {
      expect(isAppApiError(err)).toBe(true);
      const appErr = err as AppApiError;
      expect(appErr.category).toBe('HTTP_ERROR');
      expect(appErr.statusCode).toBe(500);
      expect(appErr.message).not.toContain('PrismaClient');
      expect(appErr.message).not.toContain('line 42');
      expect(appErr.isRetryable).toBe(true);
    }
  });

  it('3. Network Error: classifies missing response as NETWORK_ERROR', async () => {
    httpClient.defaults.adapter = async (config) => {
      throw new AxiosError('Network Error', 'ERR_NETWORK', config, {});
    };

    await expect(
      requestData({ url: '/villages', method: 'GET', skipAuth: true })
    ).rejects.toMatchObject({
      category: 'NETWORK_ERROR',
      code: 'NETWORK_ERROR',
      statusCode: null,
      isRetryable: true,
    });
  });

  it('4. Timeout Error: classifies ECONNABORTED as TIMEOUT_ERROR', async () => {
    httpClient.defaults.adapter = async (config) => {
      throw new AxiosError(
        'timeout of 15000ms exceeded',
        'ECONNABORTED',
        config,
        {}
      );
    };

    await expect(
      requestData({ url: '/villages', method: 'GET', skipAuth: true })
    ).rejects.toMatchObject({
      category: 'TIMEOUT_ERROR',
      code: 'TIMEOUT_ERROR',
      statusCode: null,
      isRetryable: true,
    });
  });

  it('5. Guest Request: allows Public API without token and blocks Protected API', async () => {
    let capturedAuthHeader: unknown = 'UNSET';
    httpClient.defaults.adapter = async (config) => {
      capturedAuthHeader = config.headers.get('Authorization');
      return makeAxiosResponse(config, 200, {
        success: true,
        statusCode: 200,
        data: [],
      });
    };

    // Public endpoint as Guest
    const villages = await VillageService.getVillages();
    expect(villages.items).toEqual([]);
    expect(capturedAuthHeader).toBeUndefined();

    // Protected endpoint as Guest must fail fast before network
    const adapterSpy = vi.fn();
    httpClient.defaults.adapter = adapterSpy;

    await expect(UserService.getSaved()).rejects.toMatchObject({
      category: 'AUTHENTICATION_ERROR',
      code: 'AUTH_REQUIRED',
      statusCode: 401,
    });
    expect(adapterSpy).not.toHaveBeenCalled();
  });

  it('6. Authenticated Request: automatically attaches Bearer Access Token from SecureStore', async () => {
    await setAuthTokens({
      accessToken: 'access-token-123',
      refreshToken: 'refresh-token-123',
    });

    let authHeader: unknown;
    httpClient.defaults.adapter = async (config) => {
      authHeader = config.headers.get('Authorization');
      return makeAxiosResponse(config, 200, {
        success: true,
        statusCode: 200,
        data: {
          id: 'u1',
          email: 'user@apex.vn',
          role: 'MEMBER',
        },
      });
    };

    const me = await AuthService.getMe();
    expect(me.email).toBe('user@apex.vn');
    expect(authHeader).toBe('Bearer access-token-123');
  });

  it('7 & 8. Access Token Expiration & Refresh Token: refreshes once and retries original request', async () => {
    await setAuthTokens({
      accessToken: 'expired-access',
      refreshToken: 'valid-refresh',
    });

    let protectedAttempts = 0;
    let refreshCalls = 0;

    httpClient.defaults.adapter = async (config) => {
      if (config.url === '/auth/refresh') {
        refreshCalls += 1;
        return makeAxiosResponse(config, 200, {
          success: true,
          statusCode: 200,
          data: {
            accessToken: 'new-access',
            refreshToken: 'new-refresh',
          },
        });
      }

      protectedAttempts += 1;
      const auth = config.headers.get('Authorization');
      if (auth === 'Bearer expired-access') {
        throw makeAxiosHttpError(config, 401, {
          success: false,
          statusCode: 401,
          message: 'Token expired',
        });
      }

      return makeAxiosResponse(config, 200, {
        success: true,
        statusCode: 200,
        data: { saved_village_ids: ['v1'], saved_media_ids: [] },
      });
    };

    const saved = await UserService.getSaved();
    expect(saved.saved_village_ids).toEqual(['v1']);
    expect(refreshCalls).toBe(1);
    expect(protectedAttempts).toBe(2);
    expect(await getAccessToken()).toBe('new-access');
    expect(await getRefreshToken()).toBe('new-refresh');
  });

  it('9. Concurrent Refresh Requests: 3 simultaneous 401s trigger ONLY ONE /auth/refresh call', async () => {
    await setAuthTokens({
      accessToken: 'expired-access',
      refreshToken: 'valid-refresh',
    });

    let refreshCalls = 0;

    httpClient.defaults.adapter = async (config) => {
      if (config.url === '/auth/refresh') {
        refreshCalls += 1;
        await new Promise((resolve) => setTimeout(resolve, 25));
        return makeAxiosResponse(config, 200, {
          success: true,
          statusCode: 200,
          data: {
            accessToken: 'fresh-access',
            refreshToken: 'fresh-refresh',
          },
        });
      }

      if (config.headers.get('Authorization') === 'Bearer expired-access') {
        throw makeAxiosHttpError(config, 401, {
          success: false,
          statusCode: 401,
          message: 'Expired',
        });
      }

      return makeAxiosResponse(config, 200, {
        success: true,
        statusCode: 200,
        data: { ok: true, url: config.url },
      });
    };

    const results = await Promise.all([
      requestData({ url: '/explorer/saved', method: 'GET', requiresAuth: true }),
      requestData({ url: '/explorer/history', method: 'GET', requiresAuth: true }),
      requestData({ url: '/explorer/achievements', method: 'GET', requiresAuth: true }),
    ]);

    expect(refreshCalls).toBe(1);
    expect(results).toHaveLength(3);
  });

  it('10. Logout: clears tokens and notifies listeners when refresh token is invalid', async () => {
    await setAuthTokens({
      accessToken: 'expired-access',
      refreshToken: 'revoked-refresh',
    });

    const expiredListener = vi.fn();
    const unsubscribe = onAuthSessionExpired(expiredListener);

    httpClient.defaults.adapter = async (config) => {
      if (config.url === '/auth/refresh') {
        throw makeAxiosHttpError(config, 401, {
          success: false,
          statusCode: 401,
          message: 'Refresh token revoked',
        });
      }
      throw makeAxiosHttpError(config, 401, {
        success: false,
        statusCode: 401,
        message: 'Unauthorized',
      });
    };

    await expect(UserService.getSaved()).rejects.toMatchObject({
      category: 'AUTHENTICATION_ERROR',
      statusCode: 401,
    });

    expect(expiredListener).toHaveBeenCalledTimes(1);
    expect(await getAccessToken()).toBeNull();
    expect(await getRefreshToken()).toBeNull();
    unsubscribe();
  });

  it('11. Request Retry Rules: max 1 retry on 401, no refresh on /auth/login 401, and TanStack Query skips Auth/Validation retries', async () => {
    await setAuthTokens({
      accessToken: 'stale-access',
      refreshToken: 'valid-refresh',
    });

    let refreshCalls = 0;
    let protectedCalls = 0;

    httpClient.defaults.adapter = async (config) => {
      if (config.url === '/auth/refresh') {
        refreshCalls += 1;
        return makeAxiosResponse(config, 200, {
          success: true,
          statusCode: 200,
          data: {
            accessToken: 'still-rejected-access',
            refreshToken: 'new-refresh',
          },
        });
      }

      if (config.url === '/auth/login') {
        throw makeAxiosHttpError(config, 401, {
          success: false,
          statusCode: 401,
          message: 'Invalid credentials',
        });
      }

      protectedCalls += 1;
      throw makeAxiosHttpError(config, 401, {
        success: false,
        statusCode: 401,
        message: 'Still unauthorized',
      });
    };

    // Login 401 must NOT trigger refresh
    await expect(
      AuthService.login({ email: 'a@b.com', password: 'wrong' })
    ).rejects.toMatchObject({
      category: 'AUTHENTICATION_ERROR',
      statusCode: 401,
    });
    expect(refreshCalls).toBe(0);

    // Protected 401 retries at most ONCE even if the retried request also returns 401
    await expect(UserService.getSaved()).rejects.toMatchObject({
      category: 'AUTHENTICATION_ERROR',
      statusCode: 401,
    });
    expect(refreshCalls).toBe(1);
    expect(protectedCalls).toBe(2);

    // TanStack Query retry policy
    expect(
      shouldRetryQuery(
        0,
        new AppApiError({
          category: 'AUTHENTICATION_ERROR',
          code: 'UNAUTHORIZED',
          statusCode: 401,
          message: 'Unauthorized',
          isRetryable: false,
        })
      )
    ).toBe(false);

    expect(
      shouldRetryQuery(
        0,
        new AppApiError({
          category: 'VALIDATION_ERROR',
          code: 'VALIDATION_ERROR',
          statusCode: 400,
          message: 'Bad input',
          isRetryable: false,
        })
      )
    ).toBe(false);

    expect(
      shouldRetryQuery(
        0,
        new AppApiError({
          category: 'NETWORK_ERROR',
          code: 'NETWORK_ERROR',
          statusCode: null,
          message: 'Offline',
          isRetryable: true,
        })
      )
    ).toBe(true);

    expect(
      shouldRetryQuery(
        2,
        new AppApiError({
          category: 'NETWORK_ERROR',
          code: 'NETWORK_ERROR',
          statusCode: null,
          message: 'Offline',
          isRetryable: true,
        })
      )
    ).toBe(false);
  });

  it('12. Empty Response, Null Data & Pagination: preserves backend contract safely', async () => {
    httpClient.defaults.adapter = async (config) => {
      if (config.url === '/villages') {
        return makeAxiosResponse(config, 200, {
          success: true,
          statusCode: 200,
          data: {
            items: [],
            meta: { page: 1, limit: 10, total: 0, totalPages: 0 },
          },
        });
      }
      if (config.url === '/empty-null') {
        return makeAxiosResponse(config, 200, {
          success: true,
          statusCode: 200,
          data: null,
        });
      }
      return makeAxiosResponse(config, 204, '');
    };

    const paginatedEmpty = await VillageService.getVillages({ page: 1, limit: 10 });
    expect(paginatedEmpty.items).toEqual([]);
    expect(paginatedEmpty.meta).toEqual({
      page: 1,
      limit: 10,
      total: 0,
      totalPages: 0,
    });

    const nullEnvelope = await requestEnvelope<null>({
      url: '/empty-null',
      method: 'GET',
      skipAuth: true,
    });
    expect(nullEnvelope.data).toBeNull();

    const emptyBody = await requestData<null>({
      url: '/no-content',
      method: 'DELETE',
      skipAuth: true,
    });
    expect(emptyBody).toBeNull();
  });
});
