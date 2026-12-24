import type { Artisan, GlossaryTerm, LibraryMediaItem } from '@apex/shared';
import { requestData } from '../http/httpClient';

export const ArtisanService = {
  async getArtisans(): Promise<Artisan[]> {
    const data = await requestData<Artisan[] | null>({
      url: '/artisans',
      method: 'GET',
    });
    return Array.isArray(data) ? data : [];
  },

  getArtisanById(idOrSlug: string): Promise<Artisan | null> {
    return requestData<Artisan | null>({
      url: `/artisans/${encodeURIComponent(idOrSlug)}`,
      method: 'GET',
    });
  },

  async getLibraryMedia(): Promise<LibraryMediaItem[]> {
    const data = await requestData<LibraryMediaItem[] | null>({
      url: '/library',
      method: 'GET',
    });
    return Array.isArray(data) ? data : [];
  },

  async getGlossary(): Promise<GlossaryTerm[]> {
    const data = await requestData<GlossaryTerm[] | null>({
      url: '/glossary',
      method: 'GET',
    });
    return Array.isArray(data) ? data : [];
  },
};
