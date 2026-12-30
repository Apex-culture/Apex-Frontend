import { beforeEach, describe, expect, it, vi } from 'vitest';
import { matchesVietnameseQuery, normalizeVietnamese } from '@apex/shared';
import { httpClient } from '../../http/httpClient';
import { SearchService } from '../search.service';

vi.mock('react-native', () => ({
  Platform: { OS: 'ios' },
}));

vi.mock('expo-constants', () => ({
  default: { expoConfig: { hostUri: 'localhost:8081' } },
}));

vi.mock('expo-secure-store', () => ({
  getItemAsync: vi.fn(async () => null),
  setItemAsync: vi.fn(async () => undefined),
  deleteItemAsync: vi.fn(async () => undefined),
}));

describe('FE SearchService & Vietnamese Diacritic Normalization', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('normalizes Vietnamese diacritics and matches case-insensitively', () => {
    expect(normalizeVietnamese('Đà Nẵng')).toBe('da nang');
    expect(matchesVietnameseQuery('da nang', 'Thành phố Đà Nẵng')).toBe(true);
    expect(matchesVietnameseQuery('thanh ha', 'Làng gốm Thanh Hà')).toBe(true);
    expect(matchesVietnameseQuery('non la', 'Nón lá làng Chuông')).toBe(true);
  });

  it('returns [] without calling API when autocomplete query is < 2 chars', async () => {
    const adapterSpy = vi.fn();
    httpClient.defaults.adapter = adapterSpy;

    expect(await SearchService.getSuggestions('g')).toEqual([]);
    expect(await SearchService.getSuggestions('   ')).toEqual([]);
    expect(adapterSpy).not.toHaveBeenCalled();
  });

  it('fetches suggestions and full search response from public search endpoints', async () => {
    httpClient.defaults.adapter = async (config) => {
      if (config.url === '/public/search/suggestions') {
        return {
          status: 200,
          statusText: 'OK',
          headers: {},
          config,
          data: {
            success: true,
            statusCode: 200,
            data: [
              {
                id: 'v1',
                type: 'village',
                title: 'Làng gốm Thanh Hà',
                subtitle: 'Gốm • Quảng Nam',
                slug: 'lang-gom-thanh-ha',
              },
            ],
          },
        };
      }

      return {
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
        data: {
          success: true,
          statusCode: 200,
          data: {
            query: 'khong co',
            villages: [],
            posts: [],
            isEmpty: true,
            featuredVillages: [
              {
                id: 'v1',
                name: 'Làng gốm Thanh Hà',
                slug: 'lang-gom-thanh-ha',
                province: 'Quảng Nam',
                region: 'CENTRAL',
                craftType: 'Gốm',
                shortDescription: null,
                thumbnailUrl: null,
                latitude: 15.8788,
                longitude: 108.3086,
                isVerified: true,
              },
            ],
          },
        },
      };
    };

    const suggestions = await SearchService.getSuggestions('thanh ha', 8);
    expect(suggestions).toHaveLength(1);
    expect(suggestions[0].type).toBe('village');

    const emptySearch = await SearchService.search('khong co');
    expect(emptySearch.isEmpty).toBe(true);
    expect(emptySearch.featuredVillages).toHaveLength(1);
  });
});
