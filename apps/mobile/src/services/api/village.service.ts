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
