import { z } from 'zod';

const AppEnvSchema = z.enum(['development', 'staging', 'production']);

const EnvSchema = z.object({
  appEnv: AppEnvSchema,
  apiBaseUrl: z
    .string()
    .trim()
    .url('EXPO_PUBLIC_API_URL must be a valid URL')
    .transform((url) => url.replace(/\/+$/, '')),
  apiTimeoutMs: z.coerce
    .number()
    .int()
    .min(1000, 'EXPO_PUBLIC_API_TIMEOUT_MS must be at least 1000ms')
    .max(120000, 'EXPO_PUBLIC_API_TIMEOUT_MS must not exceed 120000ms'),
});

export type AppEnv = z.infer<typeof AppEnvSchema>;
export type MobileEnvConfig = z.infer<typeof EnvSchema> & {
  backendRootUrl: string;
  isDevelopment: boolean;
  isProduction: boolean;
};

const DEFAULT_DEV_API_URL = 'http://localhost:3000/api/v1';
const DEFAULT_TIMEOUT_MS = 15000;

function resolveAppEnv(): AppEnv {
  const raw = process.env.EXPO_PUBLIC_APP_ENV?.trim().toLowerCase();
  if (raw === 'production' || raw === 'staging' || raw === 'development') {
    return raw;
  }
  const isDev =
    typeof __DEV__ !== 'undefined'
      ? __DEV__
      : process.env.NODE_ENV !== 'production';
  return isDev ? 'development' : 'production';
}

/**
 * Validates and builds the runtime environment configuration for the mobile app.
 * Never reads or exposes secret keys via EXPO_PUBLIC_* variables.
 */
export function loadEnvConfig(): MobileEnvConfig {
  const appEnv = resolveAppEnv();
  const rawApiUrl = process.env.EXPO_PUBLIC_API_URL?.trim();

  if (!rawApiUrl && appEnv === 'production') {
    throw new Error(
      'Missing EXPO_PUBLIC_API_URL in production environment. Please configure it before building.'
    );
  }

  const parsed = EnvSchema.safeParse({
    appEnv,
    apiBaseUrl: rawApiUrl || DEFAULT_DEV_API_URL,
    apiTimeoutMs:
      process.env.EXPO_PUBLIC_API_TIMEOUT_MS?.trim() || DEFAULT_TIMEOUT_MS,
  });

  if (!parsed.success) {
    const details = parsed.error.issues
      .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
      .join('; ');
    throw new Error(`Invalid mobile environment configuration: ${details}`);
  }

  const { apiBaseUrl, apiTimeoutMs } = parsed.data;
  const backendRootUrl = apiBaseUrl.replace(/\/api\/v1$/i, '');

  return {
    appEnv,
    apiBaseUrl,
    apiTimeoutMs,
    backendRootUrl,
    isDevelopment: appEnv === 'development',
    isProduction: appEnv === 'production',
  };
}

export const env: MobileEnvConfig = loadEnvConfig();
