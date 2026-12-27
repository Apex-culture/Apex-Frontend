import {
  VILLAGES_MOCK,
  type CraftCategory,
  type Region,
  type Village,
} from '@apex/shared';
import { env } from '../../config/env';
import type { ApiMeta } from '../http/apiSchemas';
import { requestData, requestEnvelope } from '../http/httpClient';

export interface BackendCraftVillageDto {
  id: string;
  name: string;
  slug: string;
  shortDescription?: string | null;
  address?: string | null;
  province: string;
  region: 'NORTH' | 'CENTRAL' | 'SOUTH';
  latitude: number | null;
  longitude: number | null;
  openingHours?: string | null;
  estimatedCost?: number | null;
  visitDurationMinutes?: number | null;
  thumbnailUrl?: string | null;
  coverImageUrl?: string | null;
  isVerified?: boolean;
  craftType?: { id: string; name: string; slug: string } | null;
}

function mapBackendRegion(region: BackendCraftVillageDto['region']): Region {
  if (region === 'NORTH') return 'Miền Bắc';
  if (region === 'CENTRAL') return 'Miền Trung';
  return 'Miền Nam';
}

function mapLatLngToPercent(lat: number, lng: number): { x: number; y: number } {
  // Approximate Vietnam bounding box: lat 8.5..23.4, lng 102.1..109.5
  const x = Math.max(12, Math.min(88, ((lng - 102.1) / (109.5 - 102.1)) * 70 + 15));
  const y = Math.max(10, Math.min(90, ((23.4 - lat) / (23.4 - 8.5)) * 78 + 10));
  return { x: Math.round(x), y: Math.round(y) };
}

function mapCraftCategory(name?: string | null): CraftCategory {
  const lower = (name ?? '').toLowerCase();
  if (lower.includes('mộc') || lower.includes('gỗ')) return 'Mộc';
  if (lower.includes('dệt') || lower.includes('lụa')) return 'Dệt';
  if (lower.includes('tranh')) return 'Tranh';
  if (lower.includes('đá')) return 'Đá';
  return 'Gốm';
}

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
   * Base Backend endpoint (/craft-villages) mapped to Village cards/markers.
   */
  async getApprovedMapVillages(): Promise<Village[]> {
    const rows = await requestData<BackendCraftVillageDto[] | null>({
      url: '/craft-villages',
      method: 'GET',
    });
    if (!Array.isArray(rows)) return [];
    return rows
      .filter((r) => r.latitude !== null && r.longitude !== null)
      .map((r) => {
        const matchedMock = VILLAGES_MOCK.find(
          (mv) =>
            mv.slug === r.slug ||
            `lang-${mv.slug}` === r.slug ||
            mv.name.toLowerCase() === r.name.toLowerCase()
        );
        return {
          id: r.id,
          slug: r.slug,
          name: r.name,
          province: r.province,
          district: r.address ?? r.province,
          region: mapBackendRegion(r.region),
          category: mapCraftCategory(r.craftType?.name),
          heritage_age: r.isVerified ? 'Đã xác thực' : 'Làng nghề truyền thống',
          short_description: r.shortDescription ?? '',
          overview: r.shortDescription ?? '',
          cultural_meaning: '',
          hero_image:
            r.thumbnailUrl ||
            r.coverImageUrl ||
            matchedMock?.hero_image ||
            'https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?auto=format&fit=crop&w=800&q=80',
        gallery: [],
        lat: r.latitude as number,
        lng: r.longitude as number,
        estimated_cost:
          typeof r.estimatedCost === 'number'
            ? `~${r.estimatedCost.toLocaleString('vi-VN')}đ`
            : null,
        suggested_duration:
          typeof r.visitDurationMinutes === 'number'
            ? `${Math.max(1, Math.round(r.visitDurationMinutes / 60))} giờ`
            : null,
        map_pos: mapLatLngToPercent(r.latitude as number, r.longitude as number),
        pin_variant: r.isVerified ? 'jade' : 'gold',
        history_timeline: [],
        craft_steps: [],
        sources: [],
          status: 'PUBLISHED' as const,
          featured: Boolean(r.isVerified),
        };
      });
  },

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
