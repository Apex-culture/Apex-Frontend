import type { SearchResponse, SearchSuggestionItem } from '@apex/shared';
import { requestData } from '../http/httpClient';

export const SearchService = {
  /**
   * Public autocomplete endpoint (GET /api/v1/public/search/suggestions).
   */
  getSuggestions(q: string, limit = 8): Promise<SearchSuggestionItem[]> {
    const trimmed = q.trim();
    if (trimmed.length < 2) {
      return Promise.resolve([]);
    }
    return requestData<SearchSuggestionItem[]>({
      url: '/public/search/suggestions',
      method: 'GET',
      params: { q: trimmed, limit },
      skipAuth: true,
    }).then((res) => (Array.isArray(res) ? res : []));
  },

  /**
   * Public full search endpoint (GET /api/v1/public/search).
   */
  search(q: string): Promise<SearchResponse> {
    return requestData<SearchResponse>({
      url: '/public/search',
      method: 'GET',
      params: { q: q.trim() },
      skipAuth: true,
    });
  },
};
