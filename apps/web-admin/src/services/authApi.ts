export interface WebAuthUser {
  id: string;
  email: string;
  fullName: string;
  role: 'MEMBER' | 'ARTISAN' | 'ADMIN' | string;
  avatarUrl?: string | null;
}

export interface WebAuthTokensResponse {
  accessToken: string;
  refreshToken: string;
  user: WebAuthUser;
}

interface ApiEnvelope<T> {
  success?: boolean;
  data?: T;
  message?: string | string[];
  error?: {
    message?: string | string[];
    code?: string;
  };
}

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api/v1'
).replace(/\/+$/, '');

function extractErrorMessage(payload: unknown, fallback: string): string {
  if (!payload || typeof payload !== 'object') return fallback;
  const body = payload as ApiEnvelope<unknown>;
  const raw = body.error?.message ?? body.message;
  if (Array.isArray(raw) && raw.length > 0) {
    return String(raw[0]);
  }
  if (typeof raw === 'string' && raw.trim()) {
    return raw;
  }
  return fallback;
}

export async function loginAdminApi(
  email: string,
  password: string
): Promise<WebAuthTokensResponse> {
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({ email, password }),
  });

  const payload = (await response.json().catch(() => null)) as
    | ApiEnvelope<WebAuthTokensResponse>
    | null;

  if (!response.ok || !payload?.data) {
    throw new Error(
      extractErrorMessage(
        payload,
        response.status === 401
          ? 'Email hoặc mật khẩu không chính xác.'
          : 'Đăng nhập không thành công. Vui lòng thử lại.'
      )
    );
  }

  return payload.data;
}

export async function getMeApi(accessToken: string): Promise<WebAuthUser> {
  const response = await fetch(`${API_BASE_URL}/auth/me`, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
      Authorization: `Bearer ${accessToken}`,
    },
  });

  const payload = (await response.json().catch(() => null)) as
    | ApiEnvelope<WebAuthUser>
    | null;

  if (!response.ok || !payload?.data) {
    throw new Error(
      extractErrorMessage(payload, 'Phiên đăng nhập đã hết hạn.')
    );
  }

  return payload.data;
}

export async function logoutAdminApi(
  accessToken: string | null,
  refreshToken: string | null
): Promise<void> {
  if (!accessToken) return;
  await fetch(`${API_BASE_URL}/auth/logout`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify(refreshToken ? { refreshToken } : {}),
  }).catch(() => undefined);
}
