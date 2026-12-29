import { requestData } from '../http/httpClient';

export type BookmarkTargetType = 'POST' | 'CRAFT_VILLAGE';
export const SHARE_CAPTION_MAX_LENGTH = 500;

export interface CommunityPost {
  id: string;
  title: string;
  content: string;
  likes_count: number;
  comments_count: number;
  shares_count?: number;
  sharesCount?: number;
  is_liked: boolean;
  is_bookmarked: boolean;
  isVerified?: boolean;
  isEdited?: boolean;
  publishedAt: string | null;
  author: {
    id: string;
    fullName: string;
    avatarUrl: string | null;
    role: string;
    isVerifiedArtisan?: boolean;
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

export type PostFeedSort = 'latest' | 'popular';

export interface PostFeedAuthorDto {
  id: string;
  fullName: string;
  avatarUrl?: string | null;
  role: string;
  isVerifiedArtisan?: boolean;
}

export interface PostFeedVillageDto {
  id: string;
  name: string;
  slug: string;
  province: string;
  region?: 'NORTH' | 'CENTRAL' | 'SOUTH';
}

export interface PostFeedMediaDto {
  id: string;
  mediaType: 'IMAGE' | 'VIDEO';
  url: string;
  caption?: string | null;
  sortOrder?: number;
}

export interface PostFeedItemDto {
  id: string;
  title: string;
  content: string;
  likesCount: number;
  commentsCount: number;
  sharesCount: number;
  likes_count?: number;
  comments_count?: number;
  shares_count?: number;
  isLiked?: boolean;
  isBookmarked?: boolean;
  is_liked?: boolean;
  is_bookmarked?: boolean;
  isVerified?: boolean;
  isEdited?: boolean;
  editedAt?: string | null;
  verifiedLabel?: string | null;
  publishedAt?: string | null;
  author: PostFeedAuthorDto;
  village?: PostFeedVillageDto | null;
  media?: PostFeedMediaDto[];
}

export interface PostFeedMetaDto {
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

export interface PostFeedResponseDto {
  items: PostFeedItemDto[];
  meta: PostFeedMetaDto;
}

export const REGION_LABELS: Record<string, string> = {
  NORTH: 'Miền Bắc',
  CENTRAL: 'Miền Trung',
  SOUTH: 'Miền Nam',
};

export const FALLBACK_FEED_POSTS: PostFeedItemDto[] = [
  {
    id: 'sample-post-1',
    title: 'Một buổi sáng chuốt gốm bên bờ sông Thu Bồn',
    content:
      'Từ 8h sáng các lò gốm tại khối Nam Diêu đã đỏ lửa. Du khách đến trải nghiệm nên mặc trang phục thoải mái để tự tay chuốt đất sét bên bàn xoay và nghe nghệ nhân kể chuyện 500 năm giữ lửa.',
    likesCount: 128,
    commentsCount: 24,
    sharesCount: 18,
    isVerified: true,
    publishedAt: '2026-12-25T07:00:00.000Z',
    author: {
      id: 'sample-artisan-1',
      fullName: 'Trần Văn Bảy',
      avatarUrl:
        'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&q=80',
      role: 'ARTISAN',
      isVerifiedArtisan: true,
    },
    village: {
      id: '32383b17-47cf-497b-be4d-0dab51965f32',
      name: 'Làng chiếu Định Yên',
      slug: 'lang-chieu-dinh-yen',
      province: 'Đồng Tháp',
      region: 'SOUTH',
    },
    media: [
      {
        id: 'sample-media-1',
        mediaType: 'IMAGE',
        url: 'https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?w=900&q=80',
      },
    ],
  },
  {
    id: 'sample-post-2',
    title: 'Kinh nghiệm đi dệt lụa cuối tuần tại Hà Đông',
    content:
      'Chỉ mất hơn 30 phút từ trung tâm Hà Nội, bạn có thể dạo quanh phố lụa Vạn Phúc, xem khung cửi cổ hoạt động và tìm hiểu cách nhuộm lụa tự nhiên truyền thống.',
    likesCount: 94,
    commentsCount: 15,
    sharesCount: 11,
    isVerified: true,
    publishedAt: '2026-12-24T10:30:00.000Z',
    author: {
      id: 'sample-member-1',
      fullName: 'Lê Hoàng Nam',
      avatarUrl:
        'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&q=80',
      role: 'MEMBER',
      isVerifiedArtisan: false,
    },
    village: {
      id: 'e6bbdc7a-5dfb-492e-864a-bcdcb08e102c',
      name: 'Làng lụa Vạn Phúc',
      slug: 'lang-lua-van-phuc',
      province: 'Hà Nội',
      region: 'NORTH',
    },
    media: [
      {
        id: 'sample-media-2',
        mediaType: 'IMAGE',
        url: 'https://images.unsplash.com/photo-1610701596007-11502861dcfa?w=900&q=80',
      },
    ],
  },
  {
    id: 'sample-post-3',
    title: 'Khám phá nghề mộc Kim Bồng và kỹ thuật chạm khắc gỗ',
    content:
      'Những đường đục tinh xảo của người thợ mộc Kim Bồng mang dấu ấn hàng trăm năm bên dòng Thu Bồn. Buổi sáng là thời điểm lý tưởng để ghé thăm xưởng và trò chuyện cùng các nghệ nhân.',
    likesCount: 72,
    commentsCount: 9,
    sharesCount: 6,
    isVerified: false,
    publishedAt: '2026-12-23T08:15:00.000Z',
    author: {
      id: 'sample-member-2',
      fullName: 'Nguyễn Minh Anh',
      avatarUrl:
        'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&q=80',
      role: 'MEMBER',
      isVerifiedArtisan: false,
    },
    village: {
      id: 'c94df991-db18-49f8-a8ef-c549d2610435',
      name: 'Làng mộc Kim Bồng',
      slug: 'lang-moc-kim-bong',
      province: 'Quảng Nam',
      region: 'CENTRAL',
    },
    media: [
      {
        id: 'sample-media-3',
        mediaType: 'IMAGE',
        url: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=900&q=80',
      },
    ],
  },
];

export type CreatePostStatus = 'PUBLISHED' | 'PRIVATE';
export type PostRegionCode = 'NORTH' | 'CENTRAL' | 'SOUTH';

export interface CreatePostMediaInput {
  mediaType: 'IMAGE' | 'VIDEO';
  url: string;
  caption?: string;
  sortOrder?: number;
}

export interface CreatePostEvidenceInput {
  title: string;
  sourceUrl?: string;
  imageUrl?: string;
  artisanInterviewed?: string;
  description?: string;
}

export interface CreatePostPayload {
  status: CreatePostStatus;
  villageId?: string;
  proposedVillageName?: string;
  proposedVillageProvince?: string;
  proposedVillageRegion?: PostRegionCode;
  title: string;
  content?: string;
  media?: CreatePostMediaInput[];
  evidences?: CreatePostEvidenceInput[];
}

export interface UploadedMediaResponseDto {
  url: string;
  relativeUrl: string;
  mediaType: 'IMAGE' | 'VIDEO';
  mimeType: string;
  size: number;
}

export interface CreatedPostResponseDto extends PostFeedItemDto {
  status: CreatePostStatus;
  priorityModeration?: boolean;
  evidences?: Array<{
    id: string;
    title: string;
    sourceUrl?: string | null;
    imageUrl?: string | null;
    artisanInterviewed?: string | null;
    description?: string | null;
  }>;
}

export interface PostShareItem {
  id: string;
  postId: string;
  shareType: 'ACCOUNT' | 'LINK';
  caption: string | null;
  createdAt: string;
  post: {
    id: string;
    title: string;
    content: string;
    isVerified: boolean;
    likesCount: number;
    commentsCount: number;
    sharesCount: number;
    publishedAt: string | null;
    createdAt: string;
    author: {
      id: string;
      fullName: string;
      avatarUrl: string | null;
      role: string;
      isVerifiedArtisan: boolean;
    };
    village: {
      id: string;
      name: string;
      slug: string;
      province: string;
      region?: 'NORTH' | 'CENTRAL' | 'SOUTH';
    } | null;
    media: PostFeedMediaDto[];
  };
}

export interface SharePostResult {
  share: PostShareItem;
  post_id: string;
  shares_count: number;
  sharesCount: number;
}

export interface DeletePostShareResult {
  deletedShareId: string;
  post_id: string;
  shares_count: number;
  sharesCount: number;
}

export const PostService = {
  getFeed(params?: {
    sort?: PostFeedSort;
    villageId?: string;
    page?: number;
    limit?: number;
  }): Promise<PostFeedResponseDto> {
    return requestData<PostFeedResponseDto>({
      url: '/posts/feed',
      method: 'GET',
      params: {
        sort: params?.sort ?? 'latest',
        ...(params?.villageId ? { village_id: params.villageId } : {}),
        page: params?.page ?? 1,
        limit: params?.limit ?? 10,
      },
    });
  },

  getPostById(postId: string): Promise<PostFeedItemDto | null> {
    return requestData<PostFeedItemDto | null>({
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

  sharePost(postId: string, caption?: string): Promise<SharePostResult> {
    return requestData<SharePostResult>({
      url: `/posts/${encodeURIComponent(postId)}/share`,
      method: 'POST',
      data: caption?.trim() ? { caption: caption.trim() } : {},
      requiresAuth: true,
    });
  },

  deletePostShare(shareId: string): Promise<DeletePostShareResult> {
    return requestData<DeletePostShareResult>({
      url: `/posts/shares/${encodeURIComponent(shareId)}`,
      method: 'DELETE',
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

  uploadMedia(asset: {
    uri: string;
    name: string;
    mimeType: string;
    webFile?: Blob | File;
  }): Promise<UploadedMediaResponseDto> {
    const formData = new FormData();
    if (asset.webFile) {
      formData.append('file', asset.webFile, asset.name);
    } else {
      formData.append('file', {
        uri: asset.uri,
        name: asset.name,
        type: asset.mimeType,
      } as unknown as Blob);
    }

    return requestData<UploadedMediaResponseDto>({
      url: '/posts/media',
      method: 'POST',
      data: formData,
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      requiresAuth: true,
    });
  },

  createPost(payload: CreatePostPayload): Promise<CreatedPostResponseDto> {
    return requestData<CreatedPostResponseDto>({
      url: '/posts',
      method: 'POST',
      data: payload,
      requiresAuth: true,
    });
  },

  updatePost(
    postId: string,
    payload: Partial<CreatePostPayload>
  ): Promise<CreatedPostResponseDto> {
    return requestData<CreatedPostResponseDto>({
      url: `/posts/${encodeURIComponent(postId)}`,
      method: 'PATCH',
      data: payload,
      requiresAuth: true,
    });
  },

  deletePost(postId: string): Promise<{ deleted: boolean; postId: string }> {
    return requestData<{ deleted: boolean; postId: string }>({
      url: `/posts/${encodeURIComponent(postId)}`,
      method: 'DELETE',
      requiresAuth: true,
    });
  },
};
