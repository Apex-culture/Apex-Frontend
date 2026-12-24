import axios, {
  type AxiosError,
  type AxiosInstance,
  type AxiosRequestConfig,
  type InternalAxiosRequestConfig,
} from 'axios';
import type { z } from 'zod';
import { env } from '../../config/env';
import { getAccessToken } from '../tokenStorage';
import { AppApiError, normalizeApiError } from './apiError';
import { type ApiSuccessEnvelope, parseApiEnvelope } from './apiSchemas';
import { refreshAccessToken } from './refreshManager';

declare module 'axios' {
  export interface AxiosRequestConfig {
    /** Skip attaching Authorization header (for public/guest or auth endpoints) */
    skipAuth?: boolean;
    /** Require an access token before sending the request (protects against guest calls) */
    requiresAuth?: boolean;
    /** Prevent automatic 401 token refresh for this request */
    skipRefresh?: boolean;
    /** Internal: marks that this request has already been retried once */
    _retry?: boolean;
    /** Internal: marks whether an access token was attached to this request */
    _hadAuthToken?: boolean;
  }
}

const AUTH_NO_REFRESH_PATHS = [
  '/auth/login',
  '/auth/register',
  '/auth/refresh',
  '/auth/logout',
];

function isNoRefreshPath(url?: string): boolean {
  if (!url) return false;
  return AUTH_NO_REFRESH_PATHS.some((path) => url.includes(path));
}

function shouldAttemptRefresh(
  error: AxiosError,
  originalRequest?: InternalAxiosRequestConfig
): originalRequest is InternalAxiosRequestConfig {
  if (!originalRequest) return false;
  if (error.response?.status !== 401) return false;
  if (originalRequest._retry) return false;
  if (originalRequest.skipAuth || originalRequest.skipRefresh) return false;
  if (!originalRequest._hadAuthToken) return false;
  if (isNoRefreshPath(originalRequest.url)) return false;
  return true;
}

export function attachInterceptors(instance: AxiosInstance): AxiosInstance {
  // Request Interceptor: inject headers, enforce guest/auth rules, attach Bearer token
  instance.interceptors.request.use(
    async (config: InternalAxiosRequestConfig) => {
      const isFormData =
        typeof FormData !== 'undefined' && config.data instanceof FormData;
      if (!isFormData && !config.headers.get('Content-Type')) {
        config.headers.set('Content-Type', 'application/json');
      }
      if (!config.headers.get('Accept')) {
        config.headers.set('Accept', 'application/json');
      }

      if (config.skipAuth) {
        config.headers.delete('Authorization');
        config._hadAuthToken = false;
        return config;
      }

      const accessToken = await getAccessToken();

      if (config.requiresAuth && !accessToken) {
        return Promise.reject(
          new AppApiError({
            category: 'AUTHENTICATION_ERROR',
            code: 'AUTH_REQUIRED',
            statusCode: 401,
            message: 'Vui lòng đăng nhập để sử dụng tính năng này.',
            isRetryable: false,
          })
        );
      }

      if (accessToken) {
        if (!config.headers.get('Authorization')) {
          config.headers.set('Authorization', `Bearer ${accessToken}`);
        }
        config._hadAuthToken = true;
      } else {
        config._hadAuthToken = false;
      }

      return config;
    },
    (error: unknown) => Promise.reject(normalizeApiError(error))
  );

  // Response Interceptor: handle 401 token refresh + centralized error normalization
  instance.interceptors.response.use(
    (response) => response,
    async (error: unknown) => {
      if (axios.isAxiosError(error)) {
        const originalRequest = error.config;
        if (shouldAttemptRefresh(error, originalRequest)) {
          originalRequest._retry = true;
          try {
            const newAccessToken = await refreshAccessToken(instance);
            originalRequest.headers.set(
              'Authorization',
              `Bearer ${newAccessToken}`
            );
            return instance(originalRequest);
          } catch (refreshError) {
            return Promise.reject(normalizeApiError(refreshError));
          }
        }
      }

      return Promise.reject(normalizeApiError(error));
    }
  );

  return instance;
}

/**
 * Single shared Axios instance for the entire mobile application.
 */
export const httpClient: AxiosInstance = attachInterceptors(
  axios.create({
    baseURL: env.apiBaseUrl,
    timeout: env.apiTimeoutMs,
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
  })
);

export interface RequestOptions<T> extends AxiosRequestConfig {
  responseSchema?: z.ZodType<T>;
}

/**
 * Executes an HTTP request through the shared Axios instance,
 * validates & unwraps the Backend response envelope, and throws AppApiError on failure.
 */
export async function requestEnvelope<T>(
  config: RequestOptions<T>
): Promise<ApiSuccessEnvelope<T>> {
  const { responseSchema, ...axiosConfig } = config;
  try {
    const response = await httpClient.request(axiosConfig);
    return parseApiEnvelope<T>(response.data, responseSchema);
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export async function requestData<T>(config: RequestOptions<T>): Promise<T> {
  const envelope = await requestEnvelope<T>(config);
  return envelope.data;
}
