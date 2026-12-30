import { requestData } from '../http/httpClient';
import type { AiItinerarySlotDto } from './aiPlanner.service';

export interface SavedItineraryDto {
  id: string;
  userId: string;
  sessionId?: string | null;
  title: string;
  description?: string | null;
  region?: 'NORTH' | 'CENTRAL' | 'SOUTH' | null;
  durationDays?: number | null;
  estimatedBudget?: string | number | null;
  scheduleData: AiItinerarySlotDto[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateItineraryPayload {
  title: string;
  description?: string;
  region?: 'NORTH' | 'CENTRAL' | 'SOUTH';
  durationDays?: number;
  estimatedBudget?: number;
  sessionId?: string;
  scheduleData: AiItinerarySlotDto[];
}

export const ItineraryService = {
  getMyItineraries(): Promise<SavedItineraryDto[]> {
    return requestData<SavedItineraryDto[]>({
      url: '/itineraries/me',
      method: 'GET',
    }).then((data) => (Array.isArray(data) ? data : []));
  },

  getById(id: string): Promise<SavedItineraryDto> {
    return requestData<SavedItineraryDto>({
      url: `/itineraries/${encodeURIComponent(id)}`,
      method: 'GET',
    });
  },

  save(payload: CreateItineraryPayload): Promise<SavedItineraryDto> {
    return requestData<SavedItineraryDto>({
      url: '/itineraries',
      method: 'POST',
      data: payload,
    });
  },

  remove(id: string): Promise<{ id: string; deleted: boolean }> {
    return requestData<{ id: string; deleted: boolean }>({
      url: `/itineraries/${encodeURIComponent(id)}`,
      method: 'DELETE',
    });
  },
};
