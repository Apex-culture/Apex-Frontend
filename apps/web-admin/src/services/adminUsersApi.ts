const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, '') ||
  'http://localhost:3000/api/v1';

function extractErrorMessage(payload: unknown, fallback: string): string {
  if (!payload || typeof payload !== 'object') return fallback;
  const record = payload as Record<string, unknown>;
  if (Array.isArray(record.message) && record.message.length > 0) {
    return String(record.message[0]);
  }
  if (typeof record.message === 'string' && record.message.trim()) {
    return record.message;
  }
  return fallback;
}

export type AdminUserRole = 'MEMBER' | 'ARTISAN' | 'ADMIN';
export type ArtisanVerificationStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface AdminUserArtisanProfile {
  id: string;
  craftName: string;
  yearsOfExperience: number | null;
  workshopAddress: string | null;
  businessLicenseNumber: string | null;
  businessLicenseUrl: string | null;
  verificationStatus: ArtisanVerificationStatus;
  rejectionReason: string | null;
  verifiedAt: string | null;
  craftType: { id: string; name: string } | null;
  craftVillage: { id: string; name: string } | null;
}

export interface AdminUserRecord {
  id: string;
  email: string;
  phoneNumber: string | null;
  fullName: string;
  role: AdminUserRole;
  avatarUrl: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  artisanProfile: AdminUserArtisanProfile | null;
}

export interface AdminUsersListResponse {
  items: AdminUserRecord[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface QueryAdminUsersParams {
  search?: string;
  role?: AdminUserRole | '';
  verificationStatus?: ArtisanVerificationStatus | '';
  isActive?: '' | 'true' | 'false';
  page?: number;
  limit?: number;
}

export async function fetchAdminUsersApi(
  accessToken: string,
  params: QueryAdminUsersParams,
): Promise<AdminUsersListResponse> {
  const qs = new URLSearchParams();
  if (params.search?.trim()) qs.set('search', params.search.trim());
  if (params.role) qs.set('role', params.role);
  if (params.verificationStatus) {
    qs.set('verificationStatus', params.verificationStatus);
  }
  if (params.isActive === 'true' || params.isActive === 'false') {
    qs.set('isActive', params.isActive);
  }
  qs.set('page', String(params.page ?? 1));
  qs.set('limit', String(params.limit ?? 20));

  const res = await fetch(`${API_BASE_URL}/admin/users?${qs.toString()}`, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
  });
  const payload = await res.json();
  if (!res.ok) {
    throw new Error(extractErrorMessage(payload, 'Không thể tải danh sách tài khoản.'));
  }
  return payload.data as AdminUsersListResponse;
}

export async function updateAdminUserStatusApi(
  accessToken: string,
  userId: string,
  isActive: boolean,
): Promise<AdminUserRecord> {
  const res = await fetch(`${API_BASE_URL}/admin/users/${userId}/status`, {
    method: 'PATCH',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ isActive }),
  });
  const payload = await res.json();
  if (!res.ok) {
    throw new Error(extractErrorMessage(payload, 'Không thể cập nhật trạng thái tài khoản.'));
  }
  return payload.data as AdminUserRecord;
}

export async function moderateAdminUserArtisanApi(
  accessToken: string,
  userId: string,
  body: {
    verificationStatus: 'APPROVED' | 'REJECTED';
    rejectionReason?: string;
  },
): Promise<AdminUserRecord> {
  const res = await fetch(
    `${API_BASE_URL}/admin/users/${userId}/artisan-verification`,
    {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    },
  );
  const payload = await res.json();
  if (!res.ok) {
    throw new Error(extractErrorMessage(payload, 'Không thể xét duyệt nghệ nhân.'));
  }
  return payload.data as AdminUserRecord;
}
