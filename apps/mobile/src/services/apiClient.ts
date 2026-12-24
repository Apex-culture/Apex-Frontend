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
import { env } from '../config/env';
import { isAppApiError, normalizeApiError } from './http/apiError';
import type { ApiMeta, ApiEnvelope } from './http/apiSchemas';
import { requestEnvelope } from './http/httpClient';
import { setAuthTokens } from './tokenStorage';

export type { ApiMeta };
export type ApiResponse<T = unknown> = ApiEnvelope<T>;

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
  token?: string;
  accessToken?: string;
  refreshToken?: string;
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

export const API_BASE_URL = env.apiBaseUrl;
export const BACKEND_ROOT_URL = env.backendRootUrl;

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
 * Backward-compatible facade over the shared Axios httpClient.
 * New code should prefer the domain services in `src/services/api/*` and TanStack Query hooks.
 */
export async function apiRequest<T>(
  pathOrUrl: string,
  init?: RequestInit & { skipAuth?: boolean }
): Promise<ApiCallResult<T>> {
  const url = pathOrUrl.startsWith('http')
    ? pathOrUrl
    : `${API_BASE_URL}${pathOrUrl.startsWith('/') ? '' : '/'}${pathOrUrl}`;

  let parsedBody: unknown = undefined;
  if (typeof init?.body === 'string') {
    try {
      parsedBody = JSON.parse(init.body);
    } catch {
      parsedBody = init.body;
    }
  } else if (init?.body !== undefined) {
    parsedBody = init.body;
  }

  try {
    const envelope = await requestEnvelope<T>({
      url: pathOrUrl,
      method: (init?.method as 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE') ?? 'GET',
      data: parsedBody,
      headers: init?.headers as Record<string, string> | undefined,
      skipAuth: init?.skipAuth,
    });

    return {
      ok: true,
      status: envelope.statusCode ?? 200,
      url,
      data: envelope.data,
      meta: envelope.meta ?? null,
      payload: envelope,
      errorCode: null,
      errorMessage: null,
    };
  } catch (error) {
    const appError = isAppApiError(error) ? error : normalizeApiError(error);
    return {
      ok: false,
      status: appError.statusCode,
      url,
      data: null,
      meta: null,
      payload: null,
      errorCode: appError.code,
      errorMessage: appError.message,
      errors: appError.details,
    };
  }
}

// Health
export function checkBackendHealth() {
  return apiRequest<HealthData>('/health', {
    method: 'GET',
    skipAuth: true,
  });
}

// Auth
export async function loginApi(email: string, password: string) {
  const result = await apiRequest<AuthResponseData>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
    skipAuth: true,
  });
  if (result.ok && result.data) {
    const accessToken = result.data.accessToken ?? result.data.token;
    if (accessToken) {
      await setAuthTokens({
        accessToken,
        refreshToken: result.data.refreshToken ?? '',
      });
    }
  }
  return result;
}

export async function registerApi(payload: {
  name: string;
  email: string;
  password: string;
  role: Exclude<UserRole, 'guest' | 'admin'>;
}) {
  const result = await apiRequest<AuthResponseData>('/auth/register', {
    method: 'POST',
    body: JSON.stringify(payload),
    skipAuth: true,
  });
  if (result.ok && result.data) {
    const accessToken = result.data.accessToken ?? result.data.token;
    if (accessToken) {
      await setAuthTokens({
        accessToken,
        refreshToken: result.data.refreshToken ?? '',
      });
    }
  }
  return result;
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
