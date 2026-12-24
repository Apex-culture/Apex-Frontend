import type { HeritageBadge, LearningPack, QuizQuestion } from '@apex/shared';
import { requestData } from '../http/httpClient';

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

export const QuizService = {
  async getQuizzes(villageId?: string): Promise<QuizQuestion[]> {
    const data = await requestData<QuizQuestion[] | null>({
      url: '/quizzes',
      method: 'GET',
      params: villageId ? { village_id: villageId } : undefined,
    });
    return Array.isArray(data) ? data : [];
  },

  submitQuiz(
    villageId: string,
    answers: Record<string, number>
  ): Promise<QuizSubmitResult> {
    return requestData<QuizSubmitResult>({
      url: `/quizzes/${encodeURIComponent(villageId)}/submit`,
      method: 'POST',
      data: { answers },
      requiresAuth: true,
    });
  },

  async getLearningPacks(): Promise<LearningPack[]> {
    const data = await requestData<LearningPack[] | null>({
      url: '/learning/packs',
      method: 'GET',
    });
    return Array.isArray(data) ? data : [];
  },

  getLearningPackBySlug(villageSlug: string): Promise<LearningPack | null> {
    return requestData<LearningPack | null>({
      url: `/learning/packs/${encodeURIComponent(villageSlug)}`,
      method: 'GET',
    });
  },

  async getBadges(): Promise<HeritageBadge[]> {
    const data = await requestData<HeritageBadge[] | null>({
      url: '/learning/badges',
      method: 'GET',
    });
    return Array.isArray(data) ? data : [];
  },
};
