import { requestData } from '../http/httpClient';
import type { SavedItineraryDto } from './itineraryValidation';

export * from './itineraryValidation';

export interface SaveItineraryPayload {
  existingId?: string;
  title: string;
  description?: string;
  region?: 'NORTH' | 'CENTRAL' | 'SOUTH' | string;
  durationDays?: number;
  estimatedBudget?: number;
  scheduleData?: unknown;
}

function normalizeBackendRegion(
  region?: string | null,
): 'NORTH' | 'CENTRAL' | 'SOUTH' | undefined {
  if (!region) return undefined;
  const upper = region.trim().toUpperCase();
  if (upper === 'NORTH' || upper === 'CENTRAL' || upper === 'SOUTH') {
    return upper;
  }
  if (region.includes('Bắc')) return 'NORTH';
  if (region.includes('Trung')) return 'CENTRAL';
  if (region.includes('Nam')) return 'SOUTH';
  return undefined;
}

export const ItineraryService = {
  async getMyItineraries(): Promise<SavedItineraryDto[]> {
    const data = await requestData<SavedItineraryDto[] | null>({
      url: '/itineraries/me',
      method: 'GET',
      requiresAuth: true,
    });
    return Array.isArray(data) ? data : [];
  },

  async getPublicById(id: string): Promise<SavedItineraryDto> {
    return requestData<SavedItineraryDto>({
      url: `/itineraries/public/${encodeURIComponent(id)}`,
      method: 'GET',
    });
  },

  async save(payload: SaveItineraryPayload): Promise<SavedItineraryDto> {
    return requestData<SavedItineraryDto>({
      url: '/itineraries',
      method: 'POST',
      data: {
        ...payload,
        region: normalizeBackendRegion(payload.region),
      },
      requiresAuth: true,
    });
  },

  async remove(id: string): Promise<void> {
    await requestData<unknown>({
      url: `/itineraries/${encodeURIComponent(id)}`,
      method: 'DELETE',
      requiresAuth: true,
    });
  },
};
