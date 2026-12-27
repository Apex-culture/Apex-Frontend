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

export interface PersonalProfileData {
  id: string;
  email: string;
  phoneNumber?: string | null;
  fullName: string;
  role: 'MEMBER' | 'ARTISAN' | 'ADMIN';
  avatarUrl: string | null;
  coverUrl?: string | null;
  bio: string | null;
  isActive: boolean;
  isVerifiedArtisan: boolean;
  craftTypeName?: string | null;
  craftName: string | null;
  artisanLabel?: string | null;
  createdAt: string;
}

export interface UpdatePersonalProfilePayload {
  fullName?: string;
  email?: string;
  phoneNumber?: string | null;
  avatarUrl?: string | null;
  coverUrl?: string | null;
  bio?: string | null;
  currentPassword?: string;
  newPassword?: string;
}

export interface MyPostSummary {
  id: string;
  title: string;
  content: string;
  status: 'PUBLISHED' | 'PRIVATE';
  isVerified: boolean;
  isEdited: boolean;
  likesCount: number;
  commentsCount: number;
  sharesCount: number;
  rejectionOrHideReason: string | null;
  createdAt: string;
  village: {
    id: string;
    name: string;
    slug: string;
    province: string;
    region: string;
  } | null;
  media?: Array<{
    id: string;
    mediaType: string;
    url: string;
  }>;
}

export interface MySavedSummary {
  villages: Array<{
    savedId: string;
    id: string;
    name: string;
    slug: string;
    province: string;
    region: string;
    thumbnailUrl: string | null;
    isVerified: boolean;
  }>;
  posts: Array<{
    bookmarkId: string;
    id: string;
    title: string;
    likesCount: number;
    commentsCount: number;
  }>;
}

export const UserService = {
  getMyProfile(): Promise<PersonalProfileData> {
    return requestData<PersonalProfileData>({
      url: '/users/me',
      method: 'GET',
      requiresAuth: true,
    });
  },

  updateMyProfile(
    payload: UpdatePersonalProfilePayload
  ): Promise<PersonalProfileData> {
    return requestData<PersonalProfileData>({
      url: '/users/me',
      method: 'PATCH',
      data: payload,
      requiresAuth: true,
    });
  },

  getMyPosts(): Promise<MyPostSummary[]> {
    return requestData<MyPostSummary[]>({
      url: '/users/me/posts',
      method: 'GET',
      requiresAuth: true,
    });
  },

  getMySaved(): Promise<MySavedSummary> {
    return requestData<MySavedSummary>({
      url: '/users/me/saved',
      method: 'GET',
      requiresAuth: true,
    });
  },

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
