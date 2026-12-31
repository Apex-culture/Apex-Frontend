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
  type RegisterPayload,
  type VillagesQueryParams,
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

// Comments & Comment Reporting (AV-18)
function mapCommentTree(
  comments: PostComment[],
  mapper: (comment: PostComment) => PostComment
): PostComment[] {
  return comments.map((comment) => {
    const mapped = mapper(comment);
    if (!mapped.replies || mapped.replies.length === 0) {
      return mapped;
    }
    const nextReplies = mapped.replies.map(mapper);
    return {
      ...mapped,
      replies: nextReplies,
      repliesCount: nextReplies.length,
    };
  });
}

export function usePostCommentsQuery(
  postId: string,
  enabled = true,
  sort: CommentSortOrder = 'newest',
  pausePolling = false
) {
  const isEnabled = Boolean(postId) && enabled;
  return useInfiniteQuery({
    queryKey: queryKeys.comments.list(postId, sort),
    initialPageParam: 1,
    queryFn: ({ pageParam }) =>
      CommentService.getPostComments(postId, pageParam, 20, sort),
    getNextPageParam: (lastPage) =>
      lastPage.meta.hasMore ? lastPage.meta.page + 1 : undefined,
    enabled: isEnabled,
    refetchInterval: isEnabled && !pausePolling ? 5000 : false,
    refetchIntervalInBackground: false,
    refetchOnWindowFocus: true,
  });
}

export function useCreateCommentMutation(postId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (
      input: string | { content: string; parentId?: string }
    ) => {
      if (typeof input === 'string') {
        return CommentService.createComment(postId, input);
      }
      return CommentService.createComment(
        postId,
        input.content,
        input.parentId
      );
    },
    onSuccess: (result) => {
      const sortVariants: CommentSortOrder[] = ['newest', 'oldest', 'top'];
      for (const sort of sortVariants) {
        queryClient.setQueryData<InfiniteData<CommentsPageResult>>(
          queryKeys.comments.list(postId, sort),
          (data) => {
            if (!data || data.pages.length === 0) {
              if (result.comment.parentId) return data;
              return {
                pageParams: [1],
                pages: [
                  {
                    comments: [{ ...result.comment, replies: [], repliesCount: 0 }],
                    meta: {
                      page: 1,
                      limit: 20,
                      total: result.commentsCount,
                      hasMore: false,
                    },
                  },
                ],
              };
            }

            if (result.comment.parentId) {
              return {
                ...data,
                pages: data.pages.map((page) => ({
                  ...page,
                  comments: page.comments.map((comment) => {
                    if (comment.id !== result.comment.parentId) return comment;
                    const existingReplies = comment.replies ?? [];
                    if (existingReplies.some((r) => r.id === result.comment.id)) {
                      return comment;
                    }
                    const nextReplies = [...existingReplies, result.comment];
                    return {
                      ...comment,
                      replies: nextReplies,
                      repliesCount: nextReplies.length,
                    };
                  }),
                  meta: {
                    ...page.meta,
                    total: result.commentsCount,
                  },
                })),
              };
            }

            const newTopLevel: PostComment = {
              ...result.comment,
              replies: result.comment.replies ?? [],
              repliesCount: result.comment.repliesCount ?? 0,
            };

            const alreadyExists = data.pages.some((p) =>
              p.comments.some((c) => c.id === newTopLevel.id)
            );
            if (alreadyExists) {
              return {
                ...data,
                pages: data.pages.map((page) => ({
                  ...page,
                  meta: { ...page.meta, total: result.commentsCount },
                })),
              };
            }

            return {
              ...data,
              pages: data.pages.map((page, index) => {
                if ((sort === 'newest' || sort === 'top') && index === 0) {
                  return {
                    ...page,
                    comments: [newTopLevel, ...page.comments],
                    meta: {
                      ...page.meta,
                      total: result.commentsCount,
                    },
                  };
                }
                if (
                  sort === 'oldest' &&
                  index === data.pages.length - 1 &&
                  !page.meta.hasMore
                ) {
                  return {
                    ...page,
                    comments: [...page.comments, newTopLevel],
                    meta: {
                      ...page.meta,
                      total: result.commentsCount,
                    },
                  };
                }
                return {
                  ...page,
                  meta: {
                    ...page.meta,
                    total: result.commentsCount,
                  },
                };
              }),
            };
          }
        );
      }
      queryClient.setQueryData(
        queryKeys.posts.detail(postId),
        (post: CommunityPost | undefined) =>
          post ? { ...post, comments_count: result.commentsCount } : post
      );
      queryClient.setQueryData<CommunityPost[]>(
        queryKeys.posts.list(),
        (posts) =>
          posts?.map((post) =>
            post.id === postId
              ? { ...post, comments_count: result.commentsCount }
              : post
          )
      );
    },
  });
}

export function useUpdateCommentMutation(postId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      commentId,
      content,
    }: {
      commentId: string;
      content: string;
    }) => CommentService.updateComment(commentId, content),
    onSuccess: (result) => {
      queryClient.setQueriesData<InfiniteData<CommentsPageResult>>(
        { queryKey: queryKeys.comments.byPost(postId) },
        (data) =>
          data
            ? {
                ...data,
                pages: data.pages.map((page) => ({
                  ...page,
                  comments: mapCommentTree(page.comments, (comment) =>
                    comment.id === result.comment.id
                      ? {
                          ...comment,
                          content: result.comment.content,
                          isEdited: result.comment.isEdited,
                          updatedAt: result.comment.updatedAt,
                        }
                      : comment
                  ),
                })),
              }
            : data
      );
    },
  });
}

export function useDeleteCommentMutation(postId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (commentId: string) => CommentService.deleteComment(commentId),
    onSuccess: (result) => {
      queryClient.setQueriesData<InfiniteData<CommentsPageResult>>(
        { queryKey: queryKeys.comments.byPost(postId) },
        (data) =>
          data
            ? {
                ...data,
                pages: data.pages.map((page) => ({
                  ...page,
                  comments: page.comments
                    .filter((comment) => comment.id !== result.deletedCommentId)
                    .map((comment) => {
                      if (!comment.replies || comment.replies.length === 0) {
                        return comment;
                      }
                      const nextReplies = comment.replies.filter(
                        (reply) => reply.id !== result.deletedCommentId
                      );
                      return {
                        ...comment,
                        replies: nextReplies,
                        repliesCount: nextReplies.length,
                      };
                    }),
                  meta: {
                    ...page.meta,
                    total: result.commentsCount,
                  },
                })),
              }
            : data
      );
      queryClient.setQueryData(
        queryKeys.posts.detail(postId),
        (post: CommunityPost | undefined) =>
          post ? { ...post, comments_count: result.commentsCount } : post
      );
      queryClient.setQueryData<CommunityPost[]>(
        queryKeys.posts.list(),
        (posts) =>
          posts?.map((post) =>
            post.id === postId
              ? { ...post, comments_count: result.commentsCount }
              : post
          )
      );
    },
  });
}

export function useToggleCommentLikeMutation(postId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (commentId: string) => CommentService.toggleCommentLike(commentId),
    onMutate: async (commentId) => {
      await queryClient.cancelQueries({
        queryKey: queryKeys.comments.byPost(postId),
      });
      const previous = queryClient.getQueriesData<
        InfiniteData<CommentsPageResult>
      >({ queryKey: queryKeys.comments.byPost(postId) });

      queryClient.setQueriesData<InfiniteData<CommentsPageResult>>(
        { queryKey: queryKeys.comments.byPost(postId) },
        (data) =>
          data
            ? {
                ...data,
                pages: data.pages.map((page) => ({
                  ...page,
                  comments: mapCommentTree(page.comments, (comment) => {
                    if (comment.id !== commentId) return comment;
                    const wasLiked = Boolean(comment.isLiked ?? comment.is_liked);
                    const prevCount =
                      comment.likesCount ?? comment.likes_count ?? 0;
                    const nextCount = Math.max(
                      0,
                      prevCount + (wasLiked ? -1 : 1)
                    );
                    return {
                      ...comment,
                      isLiked: !wasLiked,
                      is_liked: !wasLiked,
                      likesCount: nextCount,
                      likes_count: nextCount,
                    };
                  }),
                })),
              }
            : data
      );

      return { previous };
    },
    onError: (_err, _commentId, context) => {
      context?.previous.forEach(([key, data]) => {
        queryClient.setQueryData(key, data);
      });
    },
    onSuccess: (result) => {
      queryClient.setQueriesData<InfiniteData<CommentsPageResult>>(
        { queryKey: queryKeys.comments.byPost(postId) },
        (data) =>
          data
            ? {
                ...data,
                pages: data.pages.map((page) => ({
                  ...page,
                  comments: mapCommentTree(page.comments, (comment) =>
                    comment.id === result.commentId
                      ? {
                          ...comment,
                          isLiked: result.isLiked,
                          is_liked: result.isLiked,
                          likesCount: result.likesCount,
                          likes_count: result.likesCount,
                        }
                      : comment
                  ),
                })),
              }
            : data
      );
    },
  });
}

export function useCommentLikesQuery(commentId: string | null) {
  return useQuery({
    queryKey: ['comments', 'likes', commentId] as const,
    queryFn: () => CommentService.getCommentLikes(commentId!),
    enabled: Boolean(commentId),
  });
}

export function useReportCommentMutation(postId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      commentId,
      reason,
      description,
    }: {
      commentId: string;
      reason: CommentReportReason;
      description?: string;
    }) => CommentService.reportComment(commentId, { reason, description }),
    onSuccess: (_result, variables) => {
      queryClient.setQueriesData<InfiniteData<CommentsPageResult>>(
        { queryKey: queryKeys.comments.byPost(postId) },
        (data) =>
          data
            ? {
                ...data,
                pages: data.pages.map((page) => ({
                  ...page,
                  comments: mapCommentTree(page.comments, (comment) =>
                    comment.id === variables.commentId
                      ? { ...comment, hasReported: true }
                      : comment
                  ),
                })),
              }
            : data
      );
    },
  });
}
