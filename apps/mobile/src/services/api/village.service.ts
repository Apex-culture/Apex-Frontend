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
  // Calibrated to ai-vietnam-map.jpg landmass: x 24..66%, y 11..84%
  const x = Math.max(22, Math.min(68, ((lng - 102.1) / (109.5 - 102.1)) * 42 + 24));
  const y = Math.max(11, Math.min(86, ((23.4 - lat) / (23.4 - 8.5)) * 73 + 11));
  return { x: Math.round(x), y: Math.round(y) };
}

const CATEGORY_FALLBACK_IMAGE: Record<CraftCategory, string> = {
  Gốm: 'https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?auto=format&fit=crop&w=800&q=80',
  Dệt: 'https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&w=800&q=80',
  Mộc: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80',
  Tranh: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&w=800&q=80',
  Đá: 'https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=800&q=80',
};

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

export interface CraftVillageMediaDto {
  id: string;
  mediaType: 'IMAGE' | 'VIDEO';
  category: string;
  title?: string | null;
  caption?: string | null;
  url: string;
  thumbnailUrl?: string | null;
  platform?: string | null;
  duration?: string | null;
  sourceName?: string | null;
  licenseCredit?: string | null;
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
  media?: CraftVillageMediaDto[];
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

export interface PublicLibraryMediaDto extends CraftVillageMediaDto {
  villageId: string;
  villageName: string;
  villageSlug: string;
}

export const VillageService = {
  getLibraryMedia(type?: 'IMAGE' | 'VIDEO'): Promise<PublicLibraryMediaDto[]> {
    return requestData<PublicLibraryMediaDto[] | null>({
      url: '/craft-villages/media/library',
      method: 'GET',
      ...(type ? { params: { type } } : {}),
    }).then((data) => (Array.isArray(data) ? data : []));
  },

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
      .map((r) => ({
        row: r,
        lat: r.latitude !== null && r.latitude !== undefined ? Number(r.latitude) : NaN,
        lng: r.longitude !== null && r.longitude !== undefined ? Number(r.longitude) : NaN,
      }))
      .filter(({ lat, lng }) => Number.isFinite(lat) && Number.isFinite(lng))
      .map(({ row: r, lat, lng }) => {
        const matchedMock = VILLAGES_MOCK.find(
          (mv) =>
            mv.slug === r.slug ||
            `lang-${mv.slug}` === r.slug ||
            mv.name.toLowerCase() === r.name.toLowerCase()
        );
        const category = mapCraftCategory(r.craftType?.name);
        return {
          id: r.id,
          slug: r.slug,
          name: r.name,
          province: r.province,
          district: r.address ?? r.province,
          region: mapBackendRegion(r.region),
          category,
          heritage_age: r.isVerified ? 'Đã xác thực' : 'Làng nghề truyền thống',
          short_description: r.shortDescription ?? '',
          overview: r.shortDescription ?? '',
          cultural_meaning: '',
          hero_image:
            r.thumbnailUrl ||
            r.coverImageUrl ||
            matchedMock?.hero_image ||
            CATEGORY_FALLBACK_IMAGE[category],
        gallery: [],
        lat,
        lng,
        estimated_cost:
          r.estimatedCost !== null && r.estimatedCost !== undefined && Number.isFinite(Number(r.estimatedCost))
            ? `~${Number(r.estimatedCost).toLocaleString('vi-VN')}đ`
            : null,
        suggested_duration:
          typeof r.visitDurationMinutes === 'number'
            ? `${Math.max(1, Math.round(r.visitDurationMinutes / 60))} giờ`
            : null,
        map_pos:
          matchedMock?.map_pos ??
          mapLatLngToPercent(lat, lng),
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
