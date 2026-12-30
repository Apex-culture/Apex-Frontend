const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1'
).replace(/\/+$/, '');

interface ApiEnvelope<T> {
  success?: boolean;
  data?: T;
  message?: string | string[];
  error?: { message?: string | string[] };
}

function getStoredToken(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem('apex_admin_auth');
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { accessToken?: string };
    return parsed.accessToken ?? null;
  } catch {
    return null;
  }
}

async function adminFetch<T>(
  path: string,
  options: RequestInit = {},
  tokenOverride?: string | null
): Promise<T> {
  const token = tokenOverride ?? getStoredToken();
  const headers: Record<string, string> = {
    Accept: 'application/json',
    ...(options.body ? { 'Content-Type': 'application/json' } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers as Record<string, string> | undefined),
  };

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  const payload = (await response
    .json()
    .catch(() => null)) as ApiEnvelope<T> | null;

  if (!response.ok || payload?.data === undefined) {
    const raw = payload?.error?.message ?? payload?.message;
    const message = Array.isArray(raw)
      ? String(raw[0])
      : typeof raw === 'string' && raw.trim()
        ? raw
        : `Yêu cầu thất bại (${response.status})`;
    throw new Error(message);
  }

  return payload.data;
}

export interface AdminSummaryDto {
  pendingArtisans: number;
  pendingPosts: number;
  pendingReports: number;
  totalUsers: number;
  totalVillages: number;
}

export type VerificationStatusDto = 'PENDING' | 'APPROVED' | 'REJECTED';
export type ProofTypeDto =
  | 'WORKSHOP_PHOTO'
  | 'CERTIFICATE'
  | 'BUSINESS_LICENSE';

export interface AdminArtisanRequestDto {
  id: string;
  userId: string;
  craftName: string;
  yearsOfExperience?: number | null;
  workshopAddress?: string | null;
  proofType?: ProofTypeDto;
  businessLicenseNumber?: string | null;
  businessLicenseUrl?: string | null;
  verificationStatus: VerificationStatusDto;
  rejectionReason?: string | null;
  verifiedAt?: string | null;
  createdAt: string;
  user: {
    id: string;
    email: string;
    fullName: string;
    phoneNumber?: string | null;
    avatarUrl?: string | null;
    role: string;
    isVerifiedArtisan: boolean;
    artisanTickStatus?: VerificationStatusDto | null;
  };
  craftVillage?: {
    id: string;
    name: string;
    slug: string;
    province: string;
  } | null;
  verifiedBy?: {
    id: string;
    fullName: string;
    email: string;
  } | null;
}

export interface AdminUserDto {
  id: string;
  email: string;
  fullName: string;
  phoneNumber?: string | null;
  role: 'MEMBER' | 'ARTISAN' | 'ADMIN' | string;
  isActive: boolean;
  isVerifiedArtisan: boolean;
  artisanTickStatus?: VerificationStatusDto | null;
  artisanVerifiedAt?: string | null;
  createdAt: string;
}

export interface AdminVillageDto {
  id: string;
  name: string;
  slug: string;
  province: string;
  region: 'NORTH' | 'CENTRAL' | 'SOUTH';
  shortDescription?: string | null;
  thumbnailUrl?: string | null;
  isVerified?: boolean;
  status?: string;
}

export function getAdminSummaryApi(token?: string | null) {
  return adminFetch<AdminSummaryDto>('/admin/summary', { method: 'GET' }, token);
}

export function listAdminArtisansApi(
  status?: VerificationStatusDto,
  token?: string | null
) {
  const qs = status ? `?status=${encodeURIComponent(status)}` : '';
  return adminFetch<AdminArtisanRequestDto[]>(
    `/admin/artisans${qs}`,
    { method: 'GET' },
    token
  );
}

export function moderateAdminArtisanApi(
  artisanProfileId: string,
  verificationStatus: 'APPROVED' | 'REJECTED',
  rejectionReason?: string,
  token?: string | null
) {
  return adminFetch<{
    artisanProfile: AdminArtisanRequestDto;
  }>(
    `/admin/artisans/${encodeURIComponent(artisanProfileId)}/moderate`,
    {
      method: 'PATCH',
      body: JSON.stringify({
        verificationStatus,
        ...(rejectionReason ? { rejectionReason } : {}),
      }),
    },
    token
  );
}

export function listAdminUsersApi(
  params?: { search?: string; filter?: string },
  token?: string | null
) {
  const sp = new URLSearchParams();
  if (params?.search?.trim()) sp.set('search', params.search.trim());
  if (params?.filter && params.filter !== 'ALL') sp.set('filter', params.filter);
  const qs = sp.toString();
  return adminFetch<AdminUserDto[]>(
    `/admin/users${qs ? `?${qs}` : ''}`,
    { method: 'GET' },
    token
  );
}

export function updateAdminUserStatusApi(
  userId: string,
  isActive: boolean,
  token?: string | null
) {
  return adminFetch<AdminUserDto>(
    `/admin/users/${encodeURIComponent(userId)}/status`,
    {
      method: 'PATCH',
      body: JSON.stringify({ isActive }),
    },
    token
  );
}

export function listAdminVillagesApi(token?: string | null) {
  return adminFetch<AdminVillageDto[]>(
    '/craft-villages',
    { method: 'GET' },
    token
  );
}

export interface AdminVillageMediaDto {
  id: string;
  villageId: string;
  villageName: string;
  villageSlug: string;
  mediaType: 'IMAGE' | 'VIDEO';
  category: string;
  title: string | null;
  caption: string | null;
  url: string;
  thumbnailUrl: string | null;
  platform: string | null;
  duration: string | null;
  sourceName: string | null;
  licenseCredit: string | null;
  isActive: boolean;
  sortOrder: number;
  createdAt: string;
}

export function listAdminVillageMediaApi(
  params?: { type?: 'IMAGE' | 'VIDEO'; villageId?: string },
  token?: string | null
) {
  const sp = new URLSearchParams();
  if (params?.type) sp.set('type', params.type);
  if (params?.villageId) sp.set('villageId', params.villageId);
  const qs = sp.toString();
  return adminFetch<AdminVillageMediaDto[]>(
    `/admin/village-media${qs ? `?${qs}` : ''}`,
    { method: 'GET' },
    token
  );
}

export function updateAdminVillageMediaStatusApi(
  id: string,
  isActive: boolean,
  token?: string | null
) {
  return adminFetch<{ id: string; isActive: boolean }>(
    `/admin/village-media/${encodeURIComponent(id)}/status`,
    {
      method: 'PATCH',
      body: JSON.stringify({ isActive }),
    },
    token
  );
}
