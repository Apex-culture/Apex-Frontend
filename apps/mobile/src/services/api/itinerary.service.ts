import { requestData } from '../http/httpClient';
import type { SavedItineraryDto } from './itineraryValidation';

export * from './itineraryValidation';

export interface SaveItineraryPayload {
  title: string;
  description?: string;
  region?: 'NORTH' | 'CENTRAL' | 'SOUTH';
  durationDays?: number;
  estimatedBudget?: number;
  scheduleData?: unknown;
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
      data: payload,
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
