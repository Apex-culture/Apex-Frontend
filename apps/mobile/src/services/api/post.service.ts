import { requestData } from '../http/httpClient';

export type BookmarkTargetType = 'POST' | 'CRAFT_VILLAGE';

export interface CommunityPost {
  id: string;
  title: string;
  content: string;
  likes_count: number;
  comments_count: number;
  is_liked: boolean;
  is_bookmarked: boolean;
  publishedAt: string | null;
  author: {
    id: string;
    fullName: string;
    avatarUrl: string | null;
    role: string;
  };
  village: {
    id: string;
    name: string;
    slug: string;
    province: string;
  } | null;
  media: Array<{ id: string; url: string; caption: string | null }>;
}

export interface BookmarkItem {
  targetType: BookmarkTargetType;
  targetId: string;
  createdAt: string;
  post?: CommunityPost;
  village?: {
    id: string;
    name: string;
    slug: string;
    province: string;
    thumbnailUrl: string | null;
  };
}

export interface BookmarksResult {
  items: BookmarkItem[];
  counts: { posts: number; villages: number };
  page: number;
  limit: number;
  total: number;
  hasMore: boolean;
}

export interface CraftVillageBookmarkStatus {
  id: string;
  slug: string;
  is_bookmarked: boolean;
}

export const PostService = {
  getPosts(): Promise<CommunityPost[]> {
    return requestData<CommunityPost[]>({
      url: '/posts',
      method: 'GET',
    });
  },

  getPost(postId: string): Promise<CommunityPost> {
    return requestData<CommunityPost>({
      url: `/posts/${encodeURIComponent(postId)}`,
      method: 'GET',
    });
  },

  getCraftVillageBookmarkStatus(idOrSlug: string): Promise<CraftVillageBookmarkStatus> {
    return requestData<CraftVillageBookmarkStatus>({
      url: `/craft-villages/${encodeURIComponent(idOrSlug)}`,
      method: 'GET',
    });
  },

  toggleLike(postId: string): Promise<{
    post_id: string;
    is_liked: boolean;
    likes_count: number;
  }> {
    return requestData({
      url: `/posts/${encodeURIComponent(postId)}/like`,
      method: 'POST',
      requiresAuth: true,
    });
  },

  toggleBookmark(
    targetType: BookmarkTargetType,
    targetId: string
  ): Promise<{
    target_type: BookmarkTargetType;
    target_id: string;
    is_bookmarked: boolean;
  }> {
    return requestData({
      url: '/bookmarks/toggle',
      method: 'POST',
      data: { target_type: targetType, target_id: targetId },
      requiresAuth: true,
    });
  },

  getBookmarks(
    type?: BookmarkTargetType,
    page = 1,
    limit = 20
  ): Promise<BookmarksResult> {
    return requestData<BookmarksResult>({
      url: '/bookmarks',
      method: 'GET',
      params: { type, page, limit },
      requiresAuth: true,
    });
  },
};
