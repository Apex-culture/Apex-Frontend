import { requestData } from '../http/httpClient';
import type { SavedItineraryDto } from './itineraryValidation';

export * from './itineraryValidation';

export const ItineraryService = {
  async getMyItineraries(): Promise<SavedItineraryDto[]> {
    const data = await requestData<SavedItineraryDto[] | null>({
      url: '/itineraries/me',
      method: 'GET',
    });
    return Array.isArray(data) ? data : [];
  },
};
