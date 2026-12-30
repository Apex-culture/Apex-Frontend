import type { Region } from './village.types';

export type SearchItemType = 'village' | 'post';

export interface SearchSuggestionItem {
  id: string;
  type: SearchItemType;
  title: string;
  subtitle: string;
  slug: string;
  villageId?: string;
}

export interface SearchVillageResult {
  id: string;
  name: string;
  slug: string;
  province: string;
  region: Region | 'NORTH' | 'CENTRAL' | 'SOUTH';
  craftType: string;
  shortDescription: string | null;
  thumbnailUrl: string | null;
  latitude: number | null;
  longitude: number | null;
  isVerified: boolean;
}

export interface SearchPostResult {
  id: string;
  title: string;
  villageId: string | null;
  villageName: string | null;
  villageSlug: string | null;
  province: string | null;
  authorName: string;
  isVerified: boolean;
  publishedAt: string | null;
}

export interface SearchResponse {
  query: string;
  villages: SearchVillageResult[];
  posts: SearchPostResult[];
  isEmpty: boolean;
  featuredVillages: SearchVillageResult[];
}
