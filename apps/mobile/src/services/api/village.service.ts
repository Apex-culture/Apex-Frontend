import type { Village } from '@apex/shared';
import { env } from '../../config/env';
import type { ApiMeta } from '../http/apiSchemas';
import { requestData, requestEnvelope } from '../http/httpClient';

export interface VillagesQueryParams {
  search?: string;
  region?: string;
  category?: string;
  featured?: boolean;
  page?: number;
  limit?: number;
}

export interface VillagesListResult {
  items: Village[];
  meta: ApiMeta | null;
}

export interface CraftVillageExperienceDto {
  id: string;
  title: string;
  description?: string | null;
  durationMinutes?: number | null;
  estimatedCost?: string | number | null;
  imageUrl?: string | null;
}

export interface CraftVillageDetailDto {
  id: string;
  slug: string;
  name: string;
  shortDescription?: string | null;
  description?: string | null;
  history?: string | null;
  address: string;
  province: string;
  region: 'NORTH' | 'CENTRAL' | 'SOUTH';
  openingHours?: string | null;
  estimatedCost?: string | number | null;
  visitDurationMinutes?: number | null;
  thumbnailUrl?: string | null;
  coverImageUrl?: string | null;
  isVerified: boolean;
  viewCount: number;
  status: 'ACTIVE' | 'INACTIVE' | 'PENDING';
  experiences?: CraftVillageExperienceDto[];
}

export interface TaggedCommunityPostDto {
  id: string;
  title: string;
  content: string;
  likesCount: number;
  commentsCount: number;
  sharesCount: number;
  publishedAt?: string | null;
  author: {
    id: string;
    fullName: string;
    avatarUrl?: string | null;
    role: string;
    isVerifiedArtisan?: boolean;
  };
  media?: Array<{
    id: string;
    mediaType: 'IMAGE' | 'VIDEO';
    url: string;
    caption?: string | null;
  }>;
}

export const VillageService = {
  /**
   * Public endpoint (accessible by Guest and Authenticated users).
   */
  async getVillages(params?: VillagesQueryParams): Promise<VillagesListResult> {
    const envelope = await requestEnvelope<Village[] | { items: Village[]; meta?: ApiMeta } | null>({
      url: '/villages',
      method: 'GET',
      params,
    });

    if (Array.isArray(envelope.data)) {
      return { items: envelope.data, meta: envelope.meta ?? null };
    }
    if (envelope.data && Array.isArray(envelope.data.items)) {
      return {
        items: envelope.data.items,
        meta: envelope.data.meta ?? envelope.meta ?? null,
      };
    }
    return { items: [], meta: envelope.meta ?? null };
  },

  /**
   * Base Backend endpoint (/craft-villages).
   */
  getCraftVillages(): Promise<unknown[]> {
    return requestData<unknown[]>({
      url: '/craft-villages',
      method: 'GET',
    }).then((data) => (Array.isArray(data) ? data : []));
  },

  getCraftVillageDetail(slugOrId: string): Promise<CraftVillageDetailDto | null> {
    return requestData<CraftVillageDetailDto | null>({
      url: `/craft-villages/${encodeURIComponent(slugOrId)}`,
      method: 'GET',
    });
  },

  incrementVillageView(
    id: string,
  ): Promise<{ villageId: string; viewCount: number }> {
    return requestData<{ villageId: string; viewCount: number }>({
      url: `/craft-villages/${encodeURIComponent(id)}/view`,
      method: 'POST',
    });
  },

  getTaggedPostsByVillage(
    villageId: string,
    page = 1,
    limit = 10,
  ): Promise<TaggedCommunityPostDto[]> {
    return requestData<TaggedCommunityPostDto[]>({
      url: '/posts',
      method: 'GET',
      params: { village_id: villageId, page, limit },
    }).then((data) => (Array.isArray(data) ? data : []));
  },

  toggleSavedVillage(
    villageId: string,
  ): Promise<{ villageId: string; isSaved: boolean }> {
    return requestData<{ villageId: string; isSaved: boolean }>({
      url: `/interactions/saved-villages/${encodeURIComponent(villageId)}/toggle`,
      method: 'POST',
    });
  },

  getVillageBySlug(slug: string): Promise<Village | null> {
    return requestData<Village | null>({
      url: `/villages/${encodeURIComponent(slug)}`,
      method: 'GET',
    });
  },

  getNarrationUrl(slug: string): string {
    return `${env.apiBaseUrl}/villages/${encodeURIComponent(slug)}/narration`;
  },
};
