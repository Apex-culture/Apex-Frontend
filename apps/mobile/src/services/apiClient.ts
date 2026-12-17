import type {
  Artisan,
  ContributionSubmission,
  GlossaryTerm,
  HeritageBadge,
  LearningPack,
  LibraryMediaItem,
  QuizQuestion,
  UserProfile,
  UserRole,
  Village,
} from '@apex/shared';
import { getAuthToken } from './tokenStorage';

export interface ApiMeta {
  page?: number;
  limit?: number;
  total?: number;
  totalPages?: number;
  [key: string]: unknown;
}

export interface ApiSuccessPayload<T> {
  success: true;
  data: T;
  meta?: ApiMeta | null;
  message?: string | null;
}

export interface ApiErrorPayload {
  success: false;
  code?: string;
  message?: string;
  errors?: unknown;
  error?: {
    code?: string;
    message?: string;
    details?: unknown;
  };
}

export type ApiResponse<T = unknown> = ApiSuccessPayload<T> | ApiErrorPayload;

export interface ApiCallResult<T = unknown> {
  ok: boolean;
  status: number | null;
  url: string;
  data: T | null;
  meta: ApiMeta | null;
  payload: ApiResponse<T> | null;
  errorCode: string | null;
  errorMessage: string | null;
  errors?: unknown;
}

export interface HealthData {
  service?: string;
  mission?: string;
  status?: string;
  timestamp?: string;
}

export type BackendVillage = Village;

export interface AuthResponseData {
  token: string;
  user: UserProfile;
}

export interface VillagesQueryParams {
  search?: string;
  region?: string;
  category?: string;
  featured?: boolean;
  page?: number;
  limit?: number;
}

export interface QuizSubmitResult {
  village_id: string;
  total_questions: number;
  correct_count: number;
  score_percent: number;
  passed: boolean;
  points_earned?: number;
  unlocked_badge?: HeritageBadge | null;
  results?: Array<{
    question_id: string;
    selected_index: number;
    correct_index: number;
    is_correct: boolean;
    explanation: string;
  }>;
}

export interface ExplorerAchievementsData {
  points: number;
  unlocked_badges: string[];
  badges: HeritageBadge[];
  completed_lessons?: string[];
}

export interface ExplorerSavedData {
  saved_village_ids: string[];
  saved_media_ids: string[];
  villages?: Village[];
  media?: LibraryMediaItem[];
}

export interface ExplorerHistoryData {
  visited_village_ids: string[];
  villages?: Village[];
}

const DEFAULT_API_URL = 'http://localhost:4000/api/v1';

export const API_BASE_URL = (
  process.env.EXPO_PUBLIC_API_URL?.trim() || DEFAULT_API_URL
).replace(/\/+$/, '');

export const BACKEND_ROOT_URL = API_BASE_URL.replace(/\/api\/v1$/i, '');

function buildQuery(params?: Record<string, string | number | boolean | undefined>) {
  if (!params) return '';
  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== '') {
      searchParams.append(key, String(value));
    }
  });
  const qs = searchParams.toString();
  return qs ? `?${qs}` : '';
}

/**
 * Chuẩn hóa gọi API tới Apex-Backend:
 * - Interceptor tự động đọc JWT token từ expo-secure-store và gắn Authorization: Bearer <token>
 * - Parse response chuẩn { success, data, meta, message } & error { success: false, code/error, message, errors }
 */
export async function apiRequest<T>(
  pathOrUrl: string,
  init?: RequestInit & { skipAuth?: boolean }
): Promise<ApiCallResult<T>> {
  const url = pathOrUrl.startsWith('http')
    ? pathOrUrl
    : `${API_BASE_URL}${pathOrUrl.startsWith('/') ? '' : '/'}${pathOrUrl}`;

  try {
    const token = init?.skipAuth ? null : await getAuthToken();
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(init?.headers as Record<string, string> | undefined),
    };
    if (token && !headers.Authorization) {
      headers.Authorization = `Bearer ${token}`;
    }

    const response = await fetch(url, {
      ...init,
      headers,
    });

    const text = await response.text();
    let parsed: ApiResponse<T> | null = null;
    if (text) {
      try {
        parsed = JSON.parse(text) as ApiResponse<T>;
      } catch {
        parsed = null;
      }
    }

    if (response.ok && parsed && parsed.success === true) {
      return {
        ok: true,
        status: response.status,
        url,
        data: parsed.data,
        meta: parsed.meta ?? null,
        payload: parsed,
        errorCode: null,
        errorMessage: null,
      };
    }

    const errPayload = parsed && parsed.success === false ? parsed : null;
    const errorCode =
      errPayload?.code ||
      errPayload?.error?.code ||
      `HTTP_${response.status}`;
    const errorMessage =
      errPayload?.message ||
      errPayload?.error?.message ||
      `HTTP ${response.status} ${response.statusText || ''}`.trim();

    return {
      ok: false,
      status: response.status,
      url,
      data: null,
      meta: null,
      payload: parsed,
      errorCode,
      errorMessage,
      errors: errPayload?.errors ?? errPayload?.error?.details,
    };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Network request failed';
    return {
      ok: false,
      status: null,
      url,
      data: null,
      meta: null,
      payload: null,
      errorCode: 'NETWORK_ERROR',
      errorMessage: message,
    };
  }
}

// Health
export function checkBackendHealth() {
  return apiRequest<HealthData>(`${BACKEND_ROOT_URL}/health`, {
    method: 'GET',
    skipAuth: true,
  });
}

// Auth
export function loginApi(email: string, password: string) {
  return apiRequest<AuthResponseData>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
    skipAuth: true,
  });
}

export function registerApi(payload: {
  name: string;
  email: string;
  password: string;
  role: Exclude<UserRole, 'guest' | 'admin'>;
}) {
  return apiRequest<AuthResponseData>('/auth/register', {
    method: 'POST',
    body: JSON.stringify(payload),
    skipAuth: true,
  });
}

export function getMeApi() {
  return apiRequest<UserProfile>('/auth/me', { method: 'GET' });
}

// Villages
export function getVillagesApi(params?: VillagesQueryParams) {
  const qs = buildQuery({
    search: params?.search,
    region: params?.region,
    category: params?.category,
    featured: params?.featured,
    page: params?.page,
    limit: params?.limit,
  });
  return apiRequest<Village[]>(`/villages${qs}`, { method: 'GET' });
}

export function getVillageBySlugApi(slug: string) {
  return apiRequest<Village>(`/villages/${encodeURIComponent(slug)}`, {
    method: 'GET',
  });
}

export function getVillageNarrationUrl(slug: string) {
  return `${API_BASE_URL}/villages/${encodeURIComponent(slug)}/narration`;
}

// Backward-compatible aliases used by backend-check.tsx
export const fetchBackendVillages = () => getVillagesApi();
export const loginExplorer = (
  email = 'minh.anh@apex-heritage.vn',
  password = 'Explorer@123'
) => loginApi(email, password);

// Artisans, Library & Glossary
export function getArtisansApi() {
  return apiRequest<Artisan[]>('/artisans', { method: 'GET' });
}

export function getArtisanByIdApi(idOrSlug: string) {
  return apiRequest<Artisan>(`/artisans/${encodeURIComponent(idOrSlug)}`, {
    method: 'GET',
  });
}

export function getLibraryApi() {
  return apiRequest<LibraryMediaItem[]>('/library', { method: 'GET' });
}

export function getGlossaryApi() {
  return apiRequest<GlossaryTerm[]>('/glossary', { method: 'GET' });
}

// Learning & Quizzes
export function getLearningPacksApi() {
  return apiRequest<LearningPack[]>('/learning/packs', { method: 'GET' });
}

export function getLearningPackBySlugApi(villageSlug: string) {
  return apiRequest<LearningPack>(
    `/learning/packs/${encodeURIComponent(villageSlug)}`,
    { method: 'GET' }
  );
}

export function getBadgesApi() {
  return apiRequest<HeritageBadge[]>('/learning/badges', { method: 'GET' });
}

export function getQuizzesApi(villageId?: string) {
  const qs = buildQuery({ village_id: villageId });
  return apiRequest<QuizQuestion[]>(`/quizzes${qs}`, { method: 'GET' });
}

export function submitQuizApi(
  villageId: string,
  answers: Record<string, number>
) {
  return apiRequest<QuizSubmitResult>(
    `/quizzes/${encodeURIComponent(villageId)}/submit`,
    {
      method: 'POST',
      body: JSON.stringify({ answers }),
    }
  );
}

// Explorer
export function getSavedApi() {
  return apiRequest<ExplorerSavedData>('/explorer/saved', { method: 'GET' });
}

export function toggleSaveVillageApi(villageId: string) {
  return apiRequest<{ saved: boolean; saved_village_ids: string[] }>(
    `/explorer/saved/villages/${encodeURIComponent(villageId)}`,
    { method: 'POST' }
  );
}

export function toggleSaveMediaApi(mediaId: string) {
  return apiRequest<{ saved: boolean; saved_media_ids: string[] }>(
    `/explorer/saved/media/${encodeURIComponent(mediaId)}`,
    { method: 'POST' }
  );
}

export function getHistoryApi() {
  return apiRequest<ExplorerHistoryData>('/explorer/history', {
    method: 'GET',
  });
}

export function recordVillageVisitApi(villageId: string) {
  return apiRequest<{ visited_village_ids: string[] }>(
    `/explorer/history/villages/${encodeURIComponent(villageId)}`,
    { method: 'POST' }
  );
}

export function getAchievementsApi() {
  return apiRequest<ExplorerAchievementsData>('/explorer/achievements', {
    method: 'GET',
  });
}

export function completeLearningPackApi(packId: string) {
  return apiRequest<{ points: number; completed_lessons: string[] }>(
    `/explorer/learning-packs/${encodeURIComponent(packId)}/complete`,
    { method: 'POST' }
  );
}

export function submitFeedbackApi(payload: {
  category: string;
  subject: string;
  message: string;
}) {
  return apiRequest<{ id: string }>('/explorer/feedback', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

// Contributor
export function getMyContributionsApi() {
  return apiRequest<ContributionSubmission[]>('/contributor/contributions', {
    method: 'GET',
  });
}

export function createContributionApi(
  payload: Omit<ContributionSubmission, 'id' | 'status' | 'submitted_at'>
) {
  return apiRequest<ContributionSubmission>('/contributor/contributions', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}
