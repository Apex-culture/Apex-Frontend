import axios from 'axios';
import { ZodError } from 'zod';

export type ApiErrorCategory =
  | 'HTTP_ERROR'
  | 'NETWORK_ERROR'
  | 'TIMEOUT_ERROR'
  | 'AUTHENTICATION_ERROR'
  | 'AUTHORIZATION_ERROR'
  | 'VALIDATION_ERROR'
  | 'UNKNOWN_ERROR';

export interface NormalizedApiError {
  category: ApiErrorCategory;
  code: string;
  statusCode: number | null;
  message: string;
  details?: string[] | Record<string, string[]>;
  isRetryable: boolean;
  timestamp: string;
}

/**
 * Standardized application error returned to Services, TanStack Query, and UI.
 * UI components never depend on AxiosError or receive raw stack traces.
 */
export class AppApiError extends Error implements NormalizedApiError {
  readonly category: ApiErrorCategory;
  readonly code: string;
  readonly statusCode: number | null;
  readonly details?: string[] | Record<string, string[]>;
  readonly isRetryable: boolean;
  readonly timestamp: string;

  constructor(params: Omit<NormalizedApiError, 'timestamp'> & { timestamp?: string }) {
    super(params.message);
    this.name = 'AppApiError';
    this.category = params.category;
    this.code = params.code;
    this.statusCode = params.statusCode;
    this.details = params.details;
    this.isRetryable = params.isRetryable;
    this.timestamp = params.timestamp ?? new Date().toISOString();
    Object.setPrototypeOf(this, AppApiError.prototype);
  }
}

export function isAppApiError(error: unknown): error is AppApiError {
  return error instanceof AppApiError;
}

interface BackendErrorShape {
  success?: boolean;
  statusCode?: number;
  error?: string | { code?: string; message?: string; details?: unknown };
  code?: string;
  message?: string | string[];
  errors?: unknown;
}

function extractBackendMessage(payload: BackendErrorShape | undefined): {
  message: string | null;
  details?: string[] | Record<string, string[]>;
  code?: string;
} {
  if (!payload || typeof payload !== 'object') {
    return { message: null };
  }

  const rawCode =
    payload.code ??
    (typeof payload.error === 'object' && payload.error !== null
      ? payload.error.code
      : typeof payload.error === 'string'
        ? payload.error
        : undefined);

  if (Array.isArray(payload.message)) {
    const messages = payload.message.filter(
      (item): item is string => typeof item === 'string' && item.trim().length > 0
    );
    return {
      message: messages[0] ?? null,
      details: messages.length > 0 ? messages : undefined,
      code: rawCode,
    };
  }

  if (typeof payload.message === 'string' && payload.message.trim().length > 0) {
    return {
      message: payload.message.trim(),
      code: rawCode,
    };
  }

  if (typeof payload.error === 'object' && payload.error !== null) {
    const nestedMsg =
      typeof payload.error.message === 'string'
        ? payload.error.message.trim()
        : null;
    return {
      message: nestedMsg,
      code: rawCode,
    };
  }

  return { message: null, code: rawCode };
}

function sanitizeServerMessage(
  statusCode: number,
  rawMessage: string | null
): string {
  if (statusCode >= 500) {
    return 'Hệ thống đang gặp sự cố, vui lòng thử lại sau.';
  }
  if (!rawMessage) {
    switch (statusCode) {
      case 400:
        return 'Dữ liệu gửi lên không hợp lệ.';
      case 401:
        return 'Phiên đăng nhập đã hết hạn hoặc không hợp lệ.';
      case 403:
        return 'Bạn không có quyền thực hiện thao tác này.';
      case 404:
        return 'Không tìm thấy dữ liệu yêu cầu.';
      case 409:
        return 'Dữ liệu bị xung đột hoặc đã tồn tại.';
      case 422:
        return 'Dữ liệu không đúng định dạng yêu cầu.';
      case 429:
        return 'Bạn thao tác quá nhanh, vui lòng thử lại sau.';
      default:
        return 'Yêu cầu không thành công, vui lòng thử lại.';
    }
  }

  // Strip accidental stack traces or multi-line technical dumps
  const singleLine = rawMessage.split(/\r?\n/)[0]?.trim() ?? '';
  if (singleLine.toLowerCase() === 'invalid credentials') {
    return 'Email hoặc mật khẩu không đúng. Vui lòng kiểm tra lại.';
  }
  return singleLine || 'Yêu cầu không thành công, vui lòng thử lại.';
}

/**
 * Converts any thrown error (AxiosError, ZodError, AppApiError, unknown)
 * into a safe, standardized AppApiError.
 */
export function normalizeApiError(error: unknown): AppApiError {
  if (error instanceof AppApiError) {
    return error;
  }

  if (error instanceof ZodError) {
    const details = error.issues.map((issue) => {
      const path = issue.path.join('.');
      return path ? `${path}: ${issue.message}` : issue.message;
    });
    return new AppApiError({
      category: 'VALIDATION_ERROR',
      code: 'VALIDATION_ERROR',
      statusCode: null,
      message: details[0] ?? 'Dữ liệu không hợp lệ.',
      details,
      isRetryable: false,
    });
  }

  if (axios.isAxiosError(error)) {
    const errorCode = error.code ?? '';
    const isTimeout =
      errorCode === 'ECONNABORTED' ||
      errorCode === 'ETIMEDOUT' ||
      error.message.toLowerCase().includes('timeout');

    if (isTimeout) {
      return new AppApiError({
        category: 'TIMEOUT_ERROR',
        code: 'TIMEOUT_ERROR',
        statusCode: null,
        message: 'Kết nối quá thời gian chờ. Vui lòng thử lại.',
        isRetryable: true,
      });
    }

    if (!error.response) {
      return new AppApiError({
        category: 'NETWORK_ERROR',
        code: 'NETWORK_ERROR',
        statusCode: null,
        message:
          'Không thể kết nối đến máy chủ. Vui lòng kiểm tra kết nối mạng.',
        isRetryable: true,
      });
    }

    const status = error.response.status;
    const payload = error.response.data as BackendErrorShape | undefined;
    const extracted = extractBackendMessage(payload);
    const safeMessage = sanitizeServerMessage(status, extracted.message);

    if (status === 401) {
      return new AppApiError({
        category: 'AUTHENTICATION_ERROR',
        code: extracted.code ?? 'UNAUTHORIZED',
        statusCode: 401,
        message: safeMessage,
        isRetryable: false,
      });
    }

    if (status === 403) {
      return new AppApiError({
        category: 'AUTHORIZATION_ERROR',
        code: extracted.code ?? 'FORBIDDEN',
        statusCode: 403,
        message: safeMessage,
        isRetryable: false,
      });
    }

    if (status === 400 || status === 422) {
      return new AppApiError({
        category: 'VALIDATION_ERROR',
        code: extracted.code ?? 'VALIDATION_ERROR',
        statusCode: status,
        message: safeMessage,
        details: extracted.details,
        isRetryable: false,
      });
    }

    return new AppApiError({
      category: 'HTTP_ERROR',
      code: extracted.code ?? `HTTP_${status}`,
      statusCode: status,
      message: safeMessage,
      details: extracted.details,
      isRetryable: status >= 500 || status === 429,
    });
  }

  return new AppApiError({
    category: 'UNKNOWN_ERROR',
    code: 'UNKNOWN_ERROR',
    statusCode: null,
    message: 'Đã xảy ra lỗi không xác định. Vui lòng thử lại.',
    isRetryable: false,
  });
}
