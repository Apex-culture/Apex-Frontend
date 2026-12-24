import { z } from 'zod';
import { AppApiError } from './apiError';

export const ApiMetaSchema = z
  .object({
    page: z.number().optional(),
    limit: z.number().optional(),
    total: z.number().optional(),
    totalPages: z.number().optional(),
  })
  .passthrough();

export type ApiMeta = z.infer<typeof ApiMetaSchema>;

export const PaginationMetaSchema = z.object({
  page: z.number().int().nonnegative(),
  limit: z.number().int().positive(),
  total: z.number().int().nonnegative(),
  totalPages: z.number().int().nonnegative(),
});

export type PaginationMeta = z.infer<typeof PaginationMetaSchema>;

export function createPaginatedSchema<T extends z.ZodTypeAny>(itemSchema: T) {
  return z.object({
    items: z.array(itemSchema),
    meta: PaginationMetaSchema,
  });
}

export function createApiSuccessSchema<T extends z.ZodTypeAny>(dataSchema: T) {
  return z.object({
    success: z.literal(true),
    statusCode: z.number().optional(),
    message: z.string().nullable().optional(),
    data: dataSchema,
    meta: ApiMetaSchema.nullable().optional(),
    timestamp: z.string().optional(),
    path: z.string().optional(),
  });
}

export interface ApiSuccessEnvelope<T> {
  success: true;
  statusCode?: number;
  message?: string | null;
  data: T;
  meta?: ApiMeta | null;
  timestamp?: string;
  path?: string;
}

export interface ApiErrorEnvelope {
  success: false;
  statusCode?: number;
  error?: string | { code?: string; message?: string; details?: unknown };
  code?: string;
  message?: string | string[];
  errors?: unknown;
  timestamp?: string;
  path?: string;
}

export type ApiEnvelope<T = unknown> = ApiSuccessEnvelope<T> | ApiErrorEnvelope;

/**
 * Validates and unwraps a NestJS TransformResponseInterceptor response.
 * Supports nullable and empty data without altering the Backend contract.
 */
export function parseApiEnvelope<T>(
  rawPayload: unknown,
  dataSchema?: z.ZodType<T>
): ApiSuccessEnvelope<T> {
  if (rawPayload === null || rawPayload === undefined || rawPayload === '') {
    return {
      success: true,
      data: null as T,
      meta: null,
    };
  }

  if (
    typeof rawPayload === 'object' &&
    rawPayload !== null &&
    'success' in rawPayload
  ) {
    const envelope = rawPayload as ApiEnvelope<unknown>;
    if (envelope.success === false) {
      const msg = Array.isArray(envelope.message)
        ? envelope.message[0]
        : envelope.message;
      throw new AppApiError({
        category: 'HTTP_ERROR',
        code: envelope.code ?? 'API_ERROR',
        statusCode: envelope.statusCode ?? null,
        message: msg || 'Yêu cầu không thành công.',
        isRetryable: false,
      });
    }

    if (envelope.success === true) {
      if (dataSchema) {
        const parsed = dataSchema.safeParse(envelope.data);
        if (!parsed.success) {
          throw new AppApiError({
            category: 'VALIDATION_ERROR',
            code: 'RESPONSE_CONTRACT_ERROR',
            statusCode: envelope.statusCode ?? null,
            message: 'Dữ liệu phản hồi từ máy chủ không đúng định dạng.',
            details: parsed.error.issues.map((i) => i.message),
            isRetryable: false,
          });
        }
        return {
          ...envelope,
          data: parsed.data,
        };
      }

      return envelope as ApiSuccessEnvelope<T>;
    }
  }

  // Fallback for raw payloads (e.g. direct JSON without TransformResponseInterceptor)
  if (dataSchema) {
    const parsed = dataSchema.safeParse(rawPayload);
    if (!parsed.success) {
      throw new AppApiError({
        category: 'VALIDATION_ERROR',
        code: 'RESPONSE_CONTRACT_ERROR',
        statusCode: null,
        message: 'Dữ liệu phản hồi từ máy chủ không đúng định dạng.',
        details: parsed.error.issues.map((i) => i.message),
        isRetryable: false,
      });
    }
    return {
      success: true,
      data: parsed.data,
      meta: null,
    };
  }

  return {
    success: true,
    data: rawPayload as T,
    meta: null,
  };
}
