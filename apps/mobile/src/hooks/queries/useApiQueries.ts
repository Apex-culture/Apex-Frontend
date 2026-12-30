import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
  type InfiniteData,
} from '@tanstack/react-query';
import {
  ArtisanService,
  AuthService,
  CommentService,
  HealthService,
  PostService,
  QuizService,
  UserService,
  VillageService,
  type BookmarkTargetType,
  type CommentReportReason,
  type CommentSortOrder,
  type CommentsPageResult,
  type CommunityPost,
  type PostComment,
  type LoginPayload,
  type CommunityPost,
  type RegisterPayload,
  type VillagesQueryParams,
  type BookmarkTargetType,
} from '../../services/api';
import type { AppApiError } from '../../services/http/apiError';
import { queryKeys } from '../../services/query/queryKeys';

// Health
export function useHealthQuery() {
  return useQuery({
    queryKey: queryKeys.health,
    queryFn: () => HealthService.checkHealth(),
  });
}

export function usePostsQuery() {
  return useQuery({
    queryKey: queryKeys.posts.list(),
    queryFn: () => PostService.getPosts(),
  });
}

export function usePostQuery(postId: string, enabled = true) {
  return useQuery({
    queryKey: queryKeys.posts.detail(postId),
    queryFn: () => PostService.getPost(postId),
    enabled: Boolean(postId) && enabled,
  });
}

export function useBookmarksQuery(type?: BookmarkTargetType, enabled = true) {
  return useInfiniteQuery({
    queryKey: queryKeys.bookmarks.list(type),
    initialPageParam: 1,
    queryFn: ({ pageParam }) => PostService.getBookmarks(type, pageParam),
    getNextPageParam: (lastPage) => (lastPage.hasMore ? lastPage.page + 1 : undefined),
    enabled,
  });
}

// Auth
export function useMeQuery(enabled = true) {
  return useQuery({
    queryKey: queryKeys.auth.me(),
    queryFn: () => AuthService.getMe(),
    enabled,
  });
}

export function useLoginMutation() {
  const queryClient = useQueryClient();
  return useMutation<
    Awaited<ReturnType<typeof AuthService.login>>,
    AppApiError,
    LoginPayload
  >({
    mutationFn: (payload) => AuthService.login(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.auth.all });
      void queryClient.invalidateQueries({ queryKey: ['user'] });
    },
  });
}

export function useRegisterMutation() {
  const queryClient = useQueryClient();
  return useMutation<
    Awaited<ReturnType<typeof AuthService.register>>,
    AppApiError,
    RegisterPayload
  >({
    mutationFn: (payload) => AuthService.register(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.auth.all });
    },
  });
}

export function useLogoutMutation() {
  const queryClient = useQueryClient();
  return useMutation<{ revoked: boolean }, AppApiError, void>({
    mutationFn: () => AuthService.logout(),
    onSettled: () => {
      queryClient.removeQueries({ queryKey: queryKeys.auth.all });
      queryClient.removeQueries({ queryKey: ['user'] });
    },
  });
}

// Villages
export function useVillagesQuery(params?: VillagesQueryParams) {
  return useQuery({
    queryKey: queryKeys.villages.list(params),
    queryFn: () => VillageService.getVillages(params),
  });
}

export function useVillageDetailQuery(slug: string, enabled = true) {
  return useQuery({
    queryKey: queryKeys.villages.detail(slug),
    queryFn: () => VillageService.getVillageBySlug(slug),
    enabled: Boolean(slug) && enabled,
  });
}

// Artisans
export function useArtisansQuery() {
  return useQuery({
    queryKey: queryKeys.artisans.all,
    queryFn: () => ArtisanService.getArtisans(),
  });
}

export function useArtisanDetailQuery(idOrSlug: string, enabled = true) {
  return useQuery({
    queryKey: queryKeys.artisans.detail(idOrSlug),
    queryFn: () => ArtisanService.getArtisanById(idOrSlug),
    enabled: Boolean(idOrSlug) && enabled,
  });
}

// Quizzes & Learning
export function useQuizzesQuery(villageId?: string) {
  return useQuery({
    queryKey: queryKeys.quizzes.list(villageId),
    queryFn: () => QuizService.getQuizzes(villageId),
  });
}

export function useSubmitQuizMutation() {
  const queryClient = useQueryClient();
  return useMutation<
    Awaited<ReturnType<typeof QuizService.submitQuiz>>,
    AppApiError,
    { villageId: string; answers: Record<string, number> }
  >({
    mutationFn: ({ villageId, answers }) => QuizService.submitQuiz(villageId, answers),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.user.achievements(),
      });
    },
  });
}

// User (Protected)
export function useSavedQuery(enabled = true) {
  return useQuery({
    queryKey: queryKeys.user.saved(),
    queryFn: () => UserService.getSaved(),
    enabled,
  });
}

export function useAchievementsQuery(enabled = true) {
  return useQuery({
    queryKey: queryKeys.user.achievements(),
    queryFn: () => UserService.getAchievements(),
    enabled,
  });
}

export function useToggleSaveVillageMutation() {
  const queryClient = useQueryClient();
  return useMutation<
    Awaited<ReturnType<typeof UserService.toggleSaveVillage>>,
    AppApiError,
    string
  >({
    mutationFn: (villageId) => UserService.toggleSaveVillage(villageId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.user.saved() });
    },
  });
}

export function useTogglePostLikeMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (postId: string) => PostService.toggleLike(postId),
    onMutate: async (postId) => {
      const listKey = queryKeys.posts.list();
      const detailKey = queryKeys.posts.detail(postId);
      await Promise.all([
        queryClient.cancelQueries({ queryKey: listKey }),
        queryClient.cancelQueries({ queryKey: detailKey }),
      ]);
      const previousPosts = queryClient.getQueryData<CommunityPost[]>(listKey);
      const previousPost = queryClient.getQueryData<CommunityPost>(detailKey);
      const current = previousPosts?.find((post) => post.id === postId) ?? previousPost;
      if (current) {
        const isLiked = !current.is_liked;
        const likesCount = Math.max(0, current.likes_count + (current.is_liked ? -1 : 1));
        const updatePost = (post: CommunityPost) =>
          post.id === postId
            ? { ...post, is_liked: isLiked, likes_count: likesCount }
            : post;
        queryClient.setQueryData<CommunityPost[]>(
          listKey,
          previousPosts?.map(updatePost)
        );
        queryClient.setQueryData<CommunityPost>(
          detailKey,
          previousPost ? updatePost(previousPost) : undefined
        );
      }
      return { previousPosts, previousPost };
    },
    onError: (_error, postId, context) => {
      if (context?.previousPosts) {
        queryClient.setQueryData(queryKeys.posts.list(), context.previousPosts);
      }
      if (context?.previousPost) {
        queryClient.setQueryData(queryKeys.posts.detail(postId), context.previousPost);
      }
    },
    onSuccess: (result) => {
      const updatePost = (post: CommunityPost) =>
        post.id === result.post_id
          ? {
              ...post,
              is_liked: result.is_liked,
              likes_count: result.likes_count,
            }
          : post;

      queryClient.setQueryData<CommunityPost[]>(queryKeys.posts.list(), (posts) =>
        posts?.map(updatePost)
      );
      queryClient.setQueryData(
        queryKeys.posts.detail(result.post_id),
        (post: CommunityPost | undefined) => (post ? updatePost(post) : post)
      );
    },
  });
}

export function useToggleBookmarkMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      targetType,
      targetId,
    }: {
      targetType: BookmarkTargetType;
      targetId: string;
      isBookmarked?: boolean;
    }) => PostService.toggleBookmark(targetType, targetId),
    onMutate: async ({ targetType, targetId, isBookmarked }) => {
      const listKey = queryKeys.posts.list();
      const detailKey = queryKeys.posts.detail(targetId);
      await Promise.all([
        queryClient.cancelQueries({ queryKey: listKey }),
        queryClient.cancelQueries({ queryKey: detailKey }),
        queryClient.cancelQueries({ queryKey: queryKeys.bookmarks.all }),
      ]);
      const previousPosts = queryClient.getQueryData<CommunityPost[]>(listKey);
      const previousPost =
        targetType === 'POST'
          ? queryClient.getQueryData<CommunityPost>(detailKey)
          : undefined;
      if (targetType === 'POST') {
        queryClient.setQueryData<CommunityPost[]>(
          listKey,
          previousPosts?.map((post) =>
            post.id === targetId ? { ...post, is_bookmarked: !isBookmarked } : post
          )
        );
        queryClient.setQueryData<CommunityPost>(
          detailKey,
          previousPost ? { ...previousPost, is_bookmarked: !isBookmarked } : undefined
        );
      }
      const previousBookmarks = queryClient.getQueriesData<
        InfiniteData<Awaited<ReturnType<typeof PostService.getBookmarks>>>
      >({ queryKey: queryKeys.bookmarks.all });
      if (isBookmarked) {
        for (const [queryKey] of previousBookmarks) {
          queryClient.setQueryData<
            InfiniteData<Awaited<ReturnType<typeof PostService.getBookmarks>>>
          >(queryKey, (data) =>
            data
              ? {
                  ...data,
                  pages: data.pages.map((page) => ({
                    ...page,
                    items: page.items.filter(
                      (item) =>
                        item.targetType !== targetType || item.targetId !== targetId
                    ),
                    counts:
                      targetType === 'POST'
                        ? {
                            ...page.counts,
                            posts: Math.max(0, page.counts.posts - 1),
                          }
                        : {
                            ...page.counts,
                            villages: Math.max(0, page.counts.villages - 1),
                          },
                    total: Math.max(0, page.total - 1),
                  })),
                }
              : data
          );
        }
      }
      return { previousPosts, previousPost, previousBookmarks };
    },
    onError: (_error, _variables, context) => {
      if (context?.previousPosts) {
        queryClient.setQueryData(queryKeys.posts.list(), context.previousPosts);
      }
      if (context?.previousPost) {
        queryClient.setQueryData(
          queryKeys.posts.detail(context.previousPost.id),
          context.previousPost
        );
      }
      context?.previousBookmarks.forEach(([queryKey, data]) => {
        queryClient.setQueryData(queryKey, data);
      });
    },
    onSuccess: (result) => {
      if (result.target_type === 'POST') {
        queryClient.setQueryData<CommunityPost[]>(queryKeys.posts.list(), (posts) =>
          posts?.map((post) =>
            post.id === result.target_id
              ? { ...post, is_bookmarked: result.is_bookmarked }
              : post
          )
        );
        queryClient.setQueryData(
          queryKeys.posts.detail(result.target_id),
          (post: CommunityPost | undefined) =>
            post ? { ...post, is_bookmarked: result.is_bookmarked } : post
        );
      }
      void queryClient.invalidateQueries({
        queryKey: queryKeys.bookmarks.all,
      });
    },
  });
}
