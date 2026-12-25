import { z } from 'zod';
import { requestData } from '../http/httpClient';
import {
  clearAuthTokens,
  getAccessToken,
  getRefreshToken,
  setAuthTokens,
} from '../tokenStorage';

export const AuthArtisanProfileSchema = z.object({
  id: z.string(),
  craftName: z.string(),
  craftVillageId: z.string().nullable().optional(),
  craftTypeId: z.string().nullable().optional(),
  businessLicenseUrl: z.string().nullable().optional(),
  verificationStatus: z.string(),
});

export const AuthUserSchema = z.object({
  id: z.string(),
  email: z.string().email(),
  fullName: z.string().optional(),
  name: z.string().optional(),
  phoneNumber: z.string().nullable().optional(),
  role: z.string(),
  avatarUrl: z.string().nullable().optional(),
  bio: z.string().nullable().optional(),
  artisanProfile: AuthArtisanProfileSchema.nullable().optional(),
});

export type AuthUserDto = z.infer<typeof AuthUserSchema>;

export const AuthTokensPayloadSchema = z.object({
  accessToken: z.string().optional(),
  refreshToken: z.string().optional(),
  token: z.string().optional(),
  user: AuthUserSchema,
});

export type AuthTokensPayload = z.infer<typeof AuthTokensPayloadSchema>;

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  fullName: string;
  email: string;
  password: string;
  accountType?: 'MEMBER' | 'ARTISAN';
  phoneNumber?: string;
  craftVillageId?: string;
  craftVillageSlug?: string;
  craftTypeId?: string;
  artisanTitle?: string;
  workshopAddress?: string;
  businessLicenseNumber?: string;
  businessLicenseUrl?: string;
}

export const AuthService = {
  async login(payload: LoginPayload): Promise<AuthTokensPayload> {
    const data = await requestData<AuthTokensPayload>({
      url: '/auth/login',
      method: 'POST',
      data: payload,
      skipAuth: true,
      skipRefresh: true,
      responseSchema: AuthTokensPayloadSchema,
    });

    const accessToken = data.accessToken ?? data.token;
    if (accessToken) {
      await setAuthTokens({
        accessToken,
        refreshToken: data.refreshToken ?? '',
      });
    }

    return data;
  },

  async register(payload: RegisterPayload): Promise<AuthTokensPayload> {
    const data = await requestData<AuthTokensPayload>({
      url: '/auth/register',
      method: 'POST',
      data: payload,
      skipAuth: true,
      skipRefresh: true,
      responseSchema: AuthTokensPayloadSchema,
    });

    const accessToken = data.accessToken ?? data.token;
    if (accessToken) {
      await setAuthTokens({
        accessToken,
        refreshToken: data.refreshToken ?? '',
      });
    }

    return data;
  },

  async refresh(refreshToken: string): Promise<AuthTokensPayload> {
    const data = await requestData<AuthTokensPayload>({
      url: '/auth/refresh',
      method: 'POST',
      data: { refreshToken },
      skipAuth: true,
      skipRefresh: true,
      responseSchema: AuthTokensPayloadSchema,
    });

    const accessToken = data.accessToken ?? data.token;
    if (accessToken && data.refreshToken) {
      await setAuthTokens({
        accessToken,
        refreshToken: data.refreshToken,
      });
    }

    return data;
  },

  async logout(): Promise<{ revoked: boolean }> {
    const refreshToken = await getRefreshToken();
    try {
      if (refreshToken) {
        return await requestData<{ revoked: boolean }>({
          url: '/auth/logout',
          method: 'POST',
          data: { refreshToken },
          requiresAuth: true,
          skipRefresh: true,
        });
      }
      return { revoked: true };
    } finally {
      await clearAuthTokens();
    }
  },

  getMe(): Promise<AuthUserDto> {
    return requestData<AuthUserDto>({
      url: '/auth/me',
      method: 'GET',
      requiresAuth: true,
      responseSchema: AuthUserSchema,
    });
  },

  async hasSession(): Promise<boolean> {
    const token = await getAccessToken();
    return Boolean(token);
  },
};
