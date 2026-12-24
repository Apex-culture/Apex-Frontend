import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

const ACCESS_TOKEN_KEY = 'apex_auth_access_token';
const REFRESH_TOKEN_KEY = 'apex_auth_refresh_token';

export interface AuthTokenPair {
  accessToken: string;
  refreshToken: string;
}

/**
 * In-memory fallback for Web platform where expo-secure-store is unavailable.
 * Avoids persisting sensitive tokens in plain-text localStorage or AsyncStorage.
 */
const webMemoryStore = new Map<string, string>();

async function readSecureItem(key: string): Promise<string | null> {
  try {
    if (Platform.OS === 'web') {
      return webMemoryStore.get(key) ?? null;
    }
    return await SecureStore.getItemAsync(key);
  } catch {
    return null;
  }
}

async function writeSecureItem(key: string, value: string): Promise<void> {
  try {
    if (Platform.OS === 'web') {
      webMemoryStore.set(key, value);
      return;
    }
    await SecureStore.setItemAsync(key, value);
  } catch {
    // Ignore storage write errors on restricted environments
  }
}

async function deleteSecureItem(key: string): Promise<void> {
  try {
    if (Platform.OS === 'web') {
      webMemoryStore.delete(key);
      return;
    }
    await SecureStore.deleteItemAsync(key);
  } catch {
    // Ignore storage delete errors
  }
}

export async function getAccessToken(): Promise<string | null> {
  return readSecureItem(ACCESS_TOKEN_KEY);
}

export async function setAccessToken(token: string): Promise<void> {
  await writeSecureItem(ACCESS_TOKEN_KEY, token);
}

export async function getRefreshToken(): Promise<string | null> {
  return readSecureItem(REFRESH_TOKEN_KEY);
}

export async function setRefreshToken(token: string): Promise<void> {
  await writeSecureItem(REFRESH_TOKEN_KEY, token);
}

export async function getAuthTokens(): Promise<{
  accessToken: string | null;
  refreshToken: string | null;
}> {
  const [accessToken, refreshToken] = await Promise.all([
    getAccessToken(),
    getRefreshToken(),
  ]);
  return { accessToken, refreshToken };
}

export async function setAuthTokens(tokens: AuthTokenPair): Promise<void> {
  await Promise.all([
    setAccessToken(tokens.accessToken),
    setRefreshToken(tokens.refreshToken),
  ]);
}

export async function clearAuthTokens(): Promise<void> {
  await Promise.all([
    deleteSecureItem(ACCESS_TOKEN_KEY),
    deleteSecureItem(REFRESH_TOKEN_KEY),
  ]);
}

// Backward-compatible aliases for existing callers
export const getAuthToken = getAccessToken;
export const setAuthToken = setAccessToken;
export const clearAuthToken = clearAuthTokens;
