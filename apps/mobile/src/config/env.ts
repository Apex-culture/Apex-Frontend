import Constants from 'expo-constants';
import { Platform } from 'react-native';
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
 * On physical iOS/Android devices running Expo Go, `localhost` points to the
 * phone itself rather than the developer machine. Automatically rewrite
 * `localhost` / `127.0.0.1` to the Expo Metro LAN host IP when available.
 */
function resolveNativeDevApiUrl(url: string): string {
  if (Platform?.OS === 'web') return url;
  if (!/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?/i.test(url)) return url;

  const hostUri =
    Constants?.expoConfig?.hostUri ??
    (Constants as { manifest2?: { extra?: { expoGo?: { debuggerHost?: string } } } })
      ?.manifest2?.extra?.expoGo?.debuggerHost;

  const lanHost = hostUri?.split(':')[0]?.trim();
  if (lanHost && lanHost !== 'localhost' && lanHost !== '127.0.0.1') {
    return url.replace(/^(https?:\/\/)(localhost|127\.0\.0\.1)/i, `$1${lanHost}`);
  }

  if (Platform?.OS === 'android') {
    return url.replace(/^(https?:\/\/)(localhost|127\.0\.0\.1)/i, '$110.0.2.2');
  }

  return url;
}

/**
 * Validates and builds the runtime environment configuration for the mobile app.
 * Never reads or exposes secret keys via EXPO_PUBLIC_* variables.
 */
function resolveNativeLanApiUrl(apiBaseUrl: string): string {
  if (Platform.OS === 'web') return apiBaseUrl;
  try {
    const parsed = new URL(apiBaseUrl);
    if (parsed.hostname !== 'localhost' && parsed.hostname !== '127.0.0.1') {
      return apiBaseUrl;
    }
    const hostUri =
      Constants.expoConfig?.hostUri ??
      (Constants as unknown as { expoGoConfig?: { debuggerHost?: string } })
        .expoGoConfig?.debuggerHost;
    const lanHost = hostUri?.split(':')[0]?.trim();
    if (lanHost && lanHost !== 'localhost' && lanHost !== '127.0.0.1') {
      parsed.hostname = lanHost;
      return parsed.toString().replace(/\/+$/, '');
    }
  } catch {
    // Keep original URL when hostUri is unavailable.
  }
  return apiBaseUrl;
}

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

  const resolvedApiBaseUrl =
    appEnv === 'development'
      ? resolveNativeDevApiUrl(parsed.data.apiBaseUrl)
      : parsed.data.apiBaseUrl;
  const { apiTimeoutMs } = parsed.data;
  const backendRootUrl = resolvedApiBaseUrl.replace(/\/api\/v1$/i, '');

  return {
    appEnv,
    apiBaseUrl: resolvedApiBaseUrl,
    apiTimeoutMs,
    backendRootUrl,
    isDevelopment: appEnv === 'development',
    isProduction: appEnv === 'production',
  };
}

export const env: MobileEnvConfig = loadEnvConfig();
