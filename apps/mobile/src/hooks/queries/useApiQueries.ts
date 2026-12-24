import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ArtisanService,
  AuthService,
  HealthService,
  QuizService,
  UserService,
  VillageService,
  type LoginPayload,
  type RegisterPayload,
  type VillagesQueryParams,
} from '../../services/api';
import type { AppApiError } from '../../services/http/apiError';
import { queryKeys } from '../../services/query/queryKeys';

// Health
export function useHealthQuery() {
  return useQuery({
    queryKey: queryKeys.health,
    queryFn: () => HealthService.checkHealth(),
  });
}

// Auth
export function useMeQuery(enabled = true) {
  return useQuery({
    queryKey: queryKeys.auth.me(),
    queryFn: () => AuthService.getMe(),
    enabled,
  });
}

export function useLoginMutation() {
  const queryClient = useQueryClient();
  return useMutation<
    Awaited<ReturnType<typeof AuthService.login>>,
    AppApiError,
    LoginPayload
  >({
    mutationFn: (payload) => AuthService.login(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.auth.all });
      void queryClient.invalidateQueries({ queryKey: ['user'] });
    },
  });
}

export function useRegisterMutation() {
  const queryClient = useQueryClient();
  return useMutation<
    Awaited<ReturnType<typeof AuthService.register>>,
    AppApiError,
    RegisterPayload
  >({
    mutationFn: (payload) => AuthService.register(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.auth.all });
    },
  });
}

export function useLogoutMutation() {
  const queryClient = useQueryClient();
  return useMutation<{ revoked: boolean }, AppApiError, void>({
    mutationFn: () => AuthService.logout(),
    onSettled: () => {
      queryClient.removeQueries({ queryKey: queryKeys.auth.all });
      queryClient.removeQueries({ queryKey: ['user'] });
    },
  });
}

// Villages
export function useVillagesQuery(params?: VillagesQueryParams) {
  return useQuery({
    queryKey: queryKeys.villages.list(params),
    queryFn: () => VillageService.getVillages(params),
  });
}

export function useVillageDetailQuery(slug: string, enabled = true) {
  return useQuery({
    queryKey: queryKeys.villages.detail(slug),
    queryFn: () => VillageService.getVillageBySlug(slug),
    enabled: Boolean(slug) && enabled,
  });
}

// Artisans
export function useArtisansQuery() {
  return useQuery({
    queryKey: queryKeys.artisans.all,
    queryFn: () => ArtisanService.getArtisans(),
  });
}

export function useArtisanDetailQuery(idOrSlug: string, enabled = true) {
  return useQuery({
    queryKey: queryKeys.artisans.detail(idOrSlug),
    queryFn: () => ArtisanService.getArtisanById(idOrSlug),
    enabled: Boolean(idOrSlug) && enabled,
  });
}

// Quizzes & Learning
export function useQuizzesQuery(villageId?: string) {
  return useQuery({
    queryKey: queryKeys.quizzes.list(villageId),
    queryFn: () => QuizService.getQuizzes(villageId),
  });
}

export function useSubmitQuizMutation() {
  const queryClient = useQueryClient();
  return useMutation<
    Awaited<ReturnType<typeof QuizService.submitQuiz>>,
    AppApiError,
    { villageId: string; answers: Record<string, number> }
  >({
    mutationFn: ({ villageId, answers }) =>
      QuizService.submitQuiz(villageId, answers),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.user.achievements(),
      });
    },
  });
}

// User (Protected)
export function useSavedQuery(enabled = true) {
  return useQuery({
    queryKey: queryKeys.user.saved(),
    queryFn: () => UserService.getSaved(),
    enabled,
  });
}

export function useAchievementsQuery(enabled = true) {
  return useQuery({
    queryKey: queryKeys.user.achievements(),
    queryFn: () => UserService.getAchievements(),
    enabled,
  });
}

export function useToggleSaveVillageMutation() {
  const queryClient = useQueryClient();
  return useMutation<
    Awaited<ReturnType<typeof UserService.toggleSaveVillage>>,
    AppApiError,
    string
  >({
    mutationFn: (villageId) => UserService.toggleSaveVillage(villageId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.user.saved() });
    },
  });
}
