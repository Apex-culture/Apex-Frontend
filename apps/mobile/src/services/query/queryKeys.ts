import type { VillagesQueryParams } from '../api/village.service';

export const queryKeys = {
  health: ['health'] as const,
  posts: {
    all: ['posts'] as const,
    list: () => ['posts', 'list'] as const,
    detail: (postId: string) => ['posts', 'detail', postId] as const,
  },
  comments: {
    all: ['comments'] as const,
    byPost: (postId: string) => ['comments', 'post', postId] as const,
    list: (postId: string, sort: string = 'newest') =>
      ['comments', 'post', postId, sort] as const,
  },
  bookmarks: {
    all: ['bookmarks'] as const,
    list: (type?: string) => ['bookmarks', 'list', type ?? 'all'] as const,
  },
  auth: {
    all: ['auth'] as const,
    me: () => ['auth', 'me'] as const,
  },
  villages: {
    all: ['villages'] as const,
    list: (params?: VillagesQueryParams) => ['villages', 'list', params ?? {}] as const,
    detail: (slug: string) => ['villages', 'detail', slug] as const,
  },
  artisans: {
    all: ['artisans'] as const,
    detail: (idOrSlug: string) => ['artisans', 'detail', idOrSlug] as const,
    library: () => ['artisans', 'library'] as const,
    glossary: () => ['artisans', 'glossary'] as const,
  },
  quizzes: {
    all: ['quizzes'] as const,
    list: (villageId?: string) => ['quizzes', 'list', villageId ?? 'all'] as const,
    learningPacks: () => ['quizzes', 'learning-packs'] as const,
    learningPack: (slug: string) => ['quizzes', 'learning-pack', slug] as const,
    badges: () => ['quizzes', 'badges'] as const,
  },
  user: {
    saved: () => ['user', 'saved'] as const,
    history: () => ['user', 'history'] as const,
    achievements: () => ['user', 'achievements'] as const,
    contributions: () => ['user', 'contributions'] as const,
  },
} as const;
