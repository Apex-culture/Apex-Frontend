import type {
  ContributionSubmission,
  HeritageBadge,
  LibraryMediaItem,
  Village,
} from '@apex/shared';
import { requestData } from '../http/httpClient';
import type { PostShareItem } from './post.service';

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
  artisanTickStatus?: 'PENDING' | 'APPROVED' | 'REJECTED' | null;
  artisanVerifiedAt?: string | null;
  craftTypeName?: string | null;
  craftName: string | null;
  artisanLabel?: string | null;
  artisanProfile?: {
    id: string;
    craftName: string;
    craftVillageId?: string | null;
    craftVillage?: {
      id: string;
      name: string;
      slug: string;
      province: string;
    } | null;
    yearsOfExperience?: number | null;
    proofType?: 'WORKSHOP_PHOTO' | 'CERTIFICATE' | 'BUSINESS_LICENSE';
    workshopAddress?: string | null;
    businessLicenseNumber?: string | null;
    businessLicenseUrl?: string | null;
    verificationStatus: 'PENDING' | 'APPROVED' | 'REJECTED';
    rejectionReason?: string | null;
    verifiedAt?: string | null;
  } | null;
  createdAt: string;
}

export interface RequestArtisanVerificationPayload {
  phoneNumber: string;
  craftVillageType: string;
  artisanTitle?: string;
  yearsOfExperience?: number;
  craftVillageId?: string;
  proofType: 'WORKSHOP_PHOTO' | 'CERTIFICATE' | 'BUSINESS_LICENSE';
  workshopAddress?: string;
  businessLicenseNumber?: string;
  businessLicenseUrl: string;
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
  editedAt?: string | null;
  likesCount: number;
  commentsCount: number;
  sharesCount: number;
  rejectionOrHideReason: string | null;
  villageId?: string | null;
  proposedVillageName?: string | null;
  proposedVillageProvince?: string | null;
  proposedVillageRegion?: 'NORTH' | 'CENTRAL' | 'SOUTH' | null;
  publishedAt?: string | null;
  createdAt: string;
  updatedAt?: string;
  village: {
    id: string;
    name: string;
    slug: string;
    province: string;
    region: string;
  } | null;
  media?: Array<{
    id: string;
    mediaType: 'IMAGE' | 'VIDEO';
    url: string;
    caption?: string | null;
    sortOrder?: number;
  }>;
  evidences?: Array<{
    id: string;
    title: string;
    sourceUrl?: string | null;
    imageUrl?: string | null;
    artisanInterviewed?: string | null;
    description?: string | null;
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
    savedAt?: string;
    id: string;
    title: string;
    content?: string;
    isVerified?: boolean;
    likesCount: number;
    commentsCount: number;
    sharesCount?: number;
    isBookmarked?: boolean;
    publishedAt?: string | null;
    createdAt?: string;
    author?: {
      id: string;
      fullName: string;
      avatarUrl: string | null;
      role: string;
      isVerifiedArtisan?: boolean;
    };
    village?: {
      id: string;
      name: string;
      slug: string;
      province?: string;
    } | null;
    media?: Array<{
      id: string;
      mediaType: 'IMAGE' | 'VIDEO';
      url: string;
      caption?: string | null;
    }>;
  }>;
}

export interface UploadedFileResult {
  url: string;
  relativeUrl: string;
  publicId: string | null;
  provider: 'cloudinary' | 'local';
  mediaType: 'IMAGE' | 'VIDEO' | 'DOCUMENT';
  mimeType: string;
  size: number;
  originalName?: string;
}

export const UserService = {
  uploadFile(
    asset: {
      uri: string;
      name: string;
      mimeType: string;
      webFile?: Blob | File;
    },
    folder: 'posts' | 'avatars' | 'artisan-proofs' | 'villages' | 'general' = 'artisan-proofs'
  ): Promise<UploadedFileResult> {
    const formData = new FormData();
    if (asset.webFile) {
      formData.append('file', asset.webFile, asset.name);
    } else {
      formData.append('file', {
        uri: asset.uri,
        name: asset.name,
        type: asset.mimeType,
      } as unknown as Blob);
    }
    return requestData<UploadedFileResult>({
      url: '/uploads',
      method: 'POST',
      params: { folder },
      data: formData,
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      requiresAuth: true,
    });
  },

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

  requestArtisanVerification(
    payload: RequestArtisanVerificationPayload
  ): Promise<PersonalProfileData> {
    return requestData<PersonalProfileData>({
      url: '/users/me/artisan-verification',
      method: 'POST',
      data: payload,
      requiresAuth: true,
    });
  },

  withdrawArtisanVerification(): Promise<PersonalProfileData> {
    return requestData<PersonalProfileData>({
      url: '/users/me/artisan-verification',
      method: 'DELETE',
      requiresAuth: true,
    });
  },

  getMyPosts(status?: 'PUBLISHED' | 'PRIVATE'): Promise<MyPostSummary[]> {
    return requestData<MyPostSummary[]>({
      url: '/users/me/posts',
      method: 'GET',
      ...(status ? { params: { status } } : {}),
      requiresAuth: true,
    });
  },

  getMyPostById(postId: string): Promise<MyPostSummary> {
    return requestData<MyPostSummary>({
      url: `/users/me/posts/${encodeURIComponent(postId)}`,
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

  getMyShares(): Promise<PostShareItem[]> {
    return requestData<PostShareItem[]>({
      url: '/users/me/shares',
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
