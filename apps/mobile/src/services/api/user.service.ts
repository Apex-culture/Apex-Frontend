import type {
  ContributionSubmission,
  HeritageBadge,
  LibraryMediaItem,
  Village,
} from '@apex/shared';
import { requestData } from '../http/httpClient';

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

export const UserService = {
  getSaved(): Promise<ExplorerSavedData> {
    return requestData<ExplorerSavedData>({
      url: '/explorer/saved',
      method: 'GET',
      requiresAuth: true,
    });
  },

  toggleSaveVillage(
    villageId: string
  ): Promise<{ saved: boolean; saved_village_ids: string[] }> {
    return requestData<{ saved: boolean; saved_village_ids: string[] }>({
      url: `/explorer/saved/villages/${encodeURIComponent(villageId)}`,
      method: 'POST',
      requiresAuth: true,
    });
  },

  toggleSaveMedia(
    mediaId: string
  ): Promise<{ saved: boolean; saved_media_ids: string[] }> {
    return requestData<{ saved: boolean; saved_media_ids: string[] }>({
      url: `/explorer/saved/media/${encodeURIComponent(mediaId)}`,
      method: 'POST',
      requiresAuth: true,
    });
  },

  getHistory(): Promise<ExplorerHistoryData> {
    return requestData<ExplorerHistoryData>({
      url: '/explorer/history',
      method: 'GET',
      requiresAuth: true,
    });
  },

  recordVillageVisit(
    villageId: string
  ): Promise<{ visited_village_ids: string[] }> {
    return requestData<{ visited_village_ids: string[] }>({
      url: `/explorer/history/villages/${encodeURIComponent(villageId)}`,
      method: 'POST',
      requiresAuth: true,
    });
  },

  getAchievements(): Promise<ExplorerAchievementsData> {
    return requestData<ExplorerAchievementsData>({
      url: '/explorer/achievements',
      method: 'GET',
      requiresAuth: true,
    });
  },

  completeLearningPack(
    packId: string
  ): Promise<{ points: number; completed_lessons: string[] }> {
    return requestData<{ points: number; completed_lessons: string[] }>({
      url: `/explorer/learning-packs/${encodeURIComponent(packId)}/complete`,
      method: 'POST',
      requiresAuth: true,
    });
  },

  submitFeedback(payload: {
    category: string;
    subject: string;
    message: string;
  }): Promise<{ id: string }> {
    return requestData<{ id: string }>({
      url: '/explorer/feedback',
      method: 'POST',
      data: payload,
      requiresAuth: true,
    });
  },

  async getMyContributions(): Promise<ContributionSubmission[]> {
    const data = await requestData<ContributionSubmission[] | null>({
      url: '/contributor/contributions',
      method: 'GET',
      requiresAuth: true,
    });
    return Array.isArray(data) ? data : [];
  },

  createContribution(
    payload: Omit<ContributionSubmission, 'id' | 'status' | 'submitted_at'>
  ): Promise<ContributionSubmission> {
    return requestData<ContributionSubmission>({
      url: '/contributor/contributions',
      method: 'POST',
      data: payload,
      requiresAuth: true,
    });
  },
};
