import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import {
  colors,
  matchesVietnameseQuery,
  radii,
  type CraftCategory,
  type Region,
} from '@apex/shared';
import { HybridFilterBar, SERIF_FONT, SOFT_SHADOW } from '@/components/ui';
import { PostActionBar } from '@/components/ui/PostActionBar';
import { useMobileStore } from '@/services/MobileStoreContext';
import {
  PostCommentsSheet,
  type CommentsSheetPostInfo,
} from '@/components/ui/PostCommentsSheet';
import {
  FALLBACK_FEED_POSTS,
  PostService,
  REGION_LABELS,
  type PostFeedItemDto,
  type PostFeedSort,
} from '@/services/api/post.service';

const PAGE_LIMIT = 10;

function formatRelativeDate(iso?: string | null): string {
  if (!iso) return 'Vừa xong';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Vừa xong';
  const diffMin = Math.max(1, Math.floor((Date.now() - date.getTime()) / 60000));
  if (diffMin < 60) return `${diffMin} phút trước`;
  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) return `${diffHours} giờ trước`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 30) return `${diffDays} ngày trước`;
  return date.toLocaleDateString('vi-VN');
}

function mergeUniquePosts(
  existing: PostFeedItemDto[],
  incoming: PostFeedItemDto[]
): PostFeedItemDto[] {
  const seen = new Set(existing.map((p) => p.id));
  const merged = [...existing];
  for (const item of incoming) {
    if (!seen.has(item.id)) {
      seen.add(item.id);
      merged.push(item);
    }
  }
  return merged;
}

export function SocialFeedSection() {
  const router = useRouter();
  const {
    villages,
    selectedRegion,
    selectedCraftCategory,
    setSelectedRegion,
    setSelectedCraftCategory,
    clearAllFilters,
  } = useMobileStore();
  const [sort, setSort] = useState<PostFeedSort>('latest');
  const [posts, setPosts] = useState<PostFeedItemDto[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [status, setStatus] = useState<'loading' | 'loaded' | 'empty' | 'error'>(
    'loading'
  );
  const [loadingMore, setLoadingMore] = useState(false);
  const [loadMoreError, setLoadMoreError] = useState<string | null>(null);
  const [activeCommentsPost, setActiveCommentsPost] =
    useState<CommentsSheetPostInfo | null>(null);

  const fetchFeed = useCallback(
    async (targetSort: PostFeedSort, targetPage: number, append: boolean) => {
      if (append) {
        setLoadingMore(true);
        setLoadMoreError(null);
      } else {
        setStatus('loading');
        setLoadMoreError(null);
      }

      try {
        const res = await PostService.getFeed({
          sort: targetSort,
          page: targetPage,
          limit: PAGE_LIMIT,
        });

        if (!append && res.items.length === 0) {
          const sortedSamples = [...FALLBACK_FEED_POSTS].sort((a, b) =>
            targetSort === 'popular'
              ? b.likesCount + b.commentsCount - (a.likesCount + a.commentsCount)
              : new Date(b.publishedAt ?? 0).getTime() -
                new Date(a.publishedAt ?? 0).getTime()
          );
          setPosts(sortedSamples);
          setHasMore(false);
          setPage(1);
          setStatus('loaded');
          return;
        }

        setPosts((prev) => (append ? mergeUniquePosts(prev, res.items) : res.items));
        setHasMore(res.meta.hasMore);
        setPage(targetPage);
        setStatus('loaded');
      } catch {
        if (append) {
          setLoadMoreError('Không thể tải thêm bài viết. Vui lòng thử lại.');
        } else {
          const sortedSamples = [...FALLBACK_FEED_POSTS].sort((a, b) =>
            targetSort === 'popular'
              ? b.likesCount + b.commentsCount - (a.likesCount + a.commentsCount)
              : new Date(b.publishedAt ?? 0).getTime() -
                new Date(a.publishedAt ?? 0).getTime()
          );
          setPosts(sortedSamples);
          setHasMore(false);
          setPage(1);
          setStatus('loaded');
        }
      } finally {
        setLoadingMore(false);
      }
    },
    []
  );

  useEffect(() => {
    let active = true;

    (async () => {
      try {
        const res = await PostService.getFeed({
          sort,
          page: 1,
          limit: PAGE_LIMIT,
        });
        if (!active) return;

        if (res.items.length === 0) {
          const sortedSamples = [...FALLBACK_FEED_POSTS].sort((a, b) =>
            sort === 'popular'
              ? b.likesCount + b.commentsCount - (a.likesCount + a.commentsCount)
              : new Date(b.publishedAt ?? 0).getTime() -
                new Date(a.publishedAt ?? 0).getTime()
          );
          setPosts(sortedSamples);
          setHasMore(false);
          setPage(1);
          setStatus('loaded');
          return;
        }

        setPosts(res.items);
        setHasMore(res.meta.hasMore);
        setPage(1);
        setStatus('loaded');
      } catch {
        if (!active) return;
        const sortedSamples = [...FALLBACK_FEED_POSTS].sort((a, b) =>
          sort === 'popular'
            ? b.likesCount + b.commentsCount - (a.likesCount + a.commentsCount)
            : new Date(b.publishedAt ?? 0).getTime() -
              new Date(a.publishedAt ?? 0).getTime()
        );
        setPosts(sortedSamples);
        setHasMore(false);
        setPage(1);
        setStatus('loaded');
      }
    })();

    return () => {
      active = false;
    };
  }, [sort]);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      void PostService.getFeed({
        sort,
        page: 1,
        limit: Math.max(PAGE_LIMIT, page * PAGE_LIMIT),
      })
        .then((res) => {
          if (!active || res.items.length === 0) return;
          setPosts(res.items);
          setHasMore(res.meta.hasMore);
        })
        .catch(() => {
          // Keep current visible list on silent focus sync failure
        });
      return () => {
        active = false;
      };
    }, [sort, page])
  );

  const handleSortChange = (nextSort: PostFeedSort) => {
    if (nextSort === sort) return;
    setStatus('loading');
    setLoadMoreError(null);
    setSort(nextSort);
  };

  const handleLoadMore = () => {
    if (loadingMore || !hasMore) return;
    fetchFeed(sort, page + 1, true);
  };

  const hasActiveFilters =
    selectedRegion !== 'Tất cả' || selectedCraftCategory !== 'Tất cả';

  const visiblePosts = posts.filter((post) => {
    const regionLabel = post.village?.region
      ? REGION_LABELS[post.village.region]
      : undefined;
    const linkedVillage = post.village
      ? villages.find(
          (v) =>
            v.id === post.village?.id ||
            v.slug === post.village?.slug ||
            v.name === post.village?.name
        )
      : undefined;
    const matchRegion =
      selectedRegion === 'Tất cả' ||
      regionLabel === selectedRegion ||
      linkedVillage?.region === selectedRegion;
    const matchCraft =
      selectedCraftCategory === 'Tất cả' ||
      linkedVillage?.category === selectedCraftCategory ||
      matchesVietnameseQuery(
        selectedCraftCategory,
        post.title,
        post.content,
        post.village?.name ?? ''
      );
    return matchRegion && matchCraft;
  });

  return (
    <View style={styles.wrapper}>
      <View style={styles.headerRow}>
        <Text style={styles.heading}>Bảng tin làng nghề</Text>

        <View style={styles.sortSwitch}>
          {(
            [
              ['latest', 'Mới nhất'],
              ['popular', 'Nổi bật'],
            ] as const
          ).map(([key, label]) => {
            const active = sort === key;
            return (
              <Pressable
                key={key}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                onPress={() => handleSortChange(key)}
                style={[styles.sortPill, active && styles.sortPillActive]}
              >
                <Text style={[styles.sortPillText, active && styles.sortPillTextActive]}>
                  {label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <HybridFilterBar
        dropdownTitle="Lọc theo vùng miền"
        options={(
          ['Tất cả', 'Miền Bắc', 'Miền Trung', 'Miền Nam'] as Array<
            'Tất cả' | Region
          >
        ).map((r) => ({ key: r, label: r }))}
        selectedKey={selectedRegion}
        onSelect={(key) => setSelectedRegion(key as 'Tất cả' | Region)}
        secondaryFilter={{
          title: 'Nghề thủ công',
          options: (
            [
              'Tất cả',
              'Gốm',
              'Mộc',
              'Dệt',
              'Tranh',
              'Đá',
            ] as Array<'Tất cả' | CraftCategory>
          ).map((c) => ({ key: c, label: c })),
          selectedKey: selectedCraftCategory,
          onSelect: (key) =>
            setSelectedCraftCategory(key as 'Tất cả' | CraftCategory),
        }}
      />

      {hasActiveFilters && (
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Text style={{ fontSize: 12.5, color: colors.text.secondary }}>
            Đang lọc: {selectedRegion} · {selectedCraftCategory}
          </Text>
          <Pressable onPress={clearAllFilters}>
            <Text style={{ fontSize: 12.5, fontWeight: '700', color: colors.brand.jadeGreen }}>
              Xóa bộ lọc
            </Text>
          </Pressable>
        </View>
      )}

      {status === 'loading' && (
        <View style={styles.skeletonCard}>
          <HeritageShimmerBlock width="45%" height={13} />
          <HeritageShimmerBlock width="90%" height={16} />
          <HeritageShimmerBlock width="100%" height={150} borderRadius={14} />
        </View>
      )}

      {status === 'empty' && (
        <View style={styles.emptyCard}>
          <Ionicons name="newspaper-outline" size={28} color={colors.text.secondary} />
          <Text style={styles.emptyText}>
            Chưa có bài viết cộng đồng nào được xuất bản.
          </Text>
        </View>
      )}

      {status === 'error' && (
        <View style={styles.emptyCard}>
          <Text style={styles.errorText}>Không thể tải bảng tin.</Text>
          <Pressable onPress={() => fetchFeed(sort, 1, false)} style={styles.retryBtn}>
            <Text style={styles.retryBtnText}>Thử lại</Text>
          </Pressable>
        </View>
      )}

      {status === 'loaded' && (
        <View style={styles.list}>
          {visiblePosts.length === 0 ? (
            <View style={styles.emptyCard}>
              <Ionicons name="newspaper-outline" size={28} color={colors.text.secondary} />
              <Text style={styles.emptyText}>
                Không có bài viết nào khớp với bộ lọc hiện tại.
              </Text>
              <Pressable onPress={clearAllFilters} style={styles.retryBtn}>
                <Text style={styles.retryBtnText}>Xóa bộ lọc</Text>
              </Pressable>
            </View>
          ) : (
            visiblePosts.map((post) => {
            const mediaUrl = post.media?.[0]?.url;
            const regionLabel = post.village?.region
              ? REGION_LABELS[post.village.region]
              : undefined;

            return (
              <View key={post.id} style={styles.card}>
                <Pressable
                  onPress={() => router.push(`/posts/${post.id}` as never)}
                  style={styles.cardContent}
                >
                  {/* Author Header */}
                  <View style={styles.authorRow}>
                    {post.author.avatarUrl ? (
                      <Image
                        source={{ uri: post.author.avatarUrl }}
                        style={styles.avatar}
                      />
                    ) : (
                      <View style={styles.avatarFallback}>
                        <Ionicons
                          name="person"
                          size={16}
                          color={colors.brand.jadeGreen}
                        />
                      </View>
                    )}

                    <View style={{ flex: 1 }}>
                      <View style={styles.authorNameRow}>
                        <Text style={styles.authorName}>{post.author.fullName}</Text>
                        {post.author.isVerifiedArtisan && (
                          <View style={styles.artisanBadge}>
                            <Ionicons name="star" size={11} color={colors.brand.gold} />
                            <Text style={styles.artisanBadgeText}>
                              Nghệ nhân xác thực
                            </Text>
                          </View>
                        )}
                      </View>
                      <Text style={styles.timestamp}>
                        {formatRelativeDate(post.publishedAt)}
                      </Text>
                    </View>
                  </View>

                  {/* Village & Region Tags */}
                  <View style={styles.tagRow}>
                    {post.village && (
                      <Pressable
                        onPress={(e) => {
                          e.stopPropagation();
                          router.push(`/villages/${post.village!.slug}`);
                        }}
                        style={styles.locationTag}
                      >
                        <Ionicons
                          name="location-outline"
                          size={13}
                          color={colors.brand.jadeGreen}
                        />
                        <Text style={styles.locationTagText} numberOfLines={1}>
                          {post.village.name}
                          {regionLabel ? ` • ${regionLabel}` : ''}
                        </Text>
                      </Pressable>
                    )}

                    {post.isVerified && (
                      <View style={styles.verifiedTag}>
                        <Ionicons
                          name="checkmark-circle"
                          size={13}
                          color={colors.brand.jadeGreen}
                        />
                        <Text style={styles.verifiedTagText}>Thông tin đã xác thực</Text>
                      </View>
                    )}
                  </View>

                  {/* Title & Excerpt with inline Xem thêm / Thu gọn */}
                  <Text style={styles.postTitle}>{post.title}</Text>
                  <RichPostText
                    text={post.content}
                    style={styles.postExcerpt}
                    numberOfLines={isExpanded ? undefined : 3}
                  />
                  {isLongContent ? (
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={
                        isExpanded ? 'Thu gọn nội dung' : 'Xem thêm nội dung'
                      }
                      onPress={(e) => {
                        e.stopPropagation();
                        setExpandedIds((prev) => ({
                          ...prev,
                          [post.id]: !prev[post.id],
                        }));
                      }}
                      hitSlop={6}
                      style={{ alignSelf: 'flex-start', marginTop: 2 }}
                    >
                      <Text
                        style={{
                          fontSize: 13,
                          fontWeight: '700',
                          color: colors.brand.jadeGreen,
                        }}
                      >
                        {isExpanded ? 'Thu gọn' : 'Xem thêm'}
                      </Text>
                    </Pressable>
                  ) : null}

                  {/* Media Preview (tap to zoom via shared ImageLightbox) */}
                  {mediaUrl && (
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel="Phóng to ảnh bài viết"
                      onPress={(e) => {
                        e.stopPropagation();
                        if (postImages.length > 0) {
                          setLightbox({ images: postImages, index: 0 });
                        }
                      }}
                      style={{ position: 'relative' }}
                    >
                      <Image
                        source={{ uri: mediaUrl }}
                        style={styles.postImage}
                      />
                      {extraImageCount > 0 ? (
                        <View
                          style={{
                            position: 'absolute',
                            right: 10,
                            bottom: 10,
                            backgroundColor: 'rgba(0,0,0,0.65)',
                            borderRadius: 12,
                            paddingHorizontal: 10,
                            paddingVertical: 4,
                          }}
                        >
                          <Text
                            style={{
                              color: colors.surface.white,
                              fontSize: 12.5,
                              fontWeight: '700',
                            }}
                          >
                            +{extraImageCount} ảnh
                          </Text>
                        </View>
                      ) : null}
                    </Pressable>
                  )}
                </Pressable>
                <PostActionBar
                  postId={post.id}
                  likesCount={post.likesCount ?? 0}
                  isLiked={post.isLiked ?? false}
                  isBookmarked={post.isBookmarked ?? false}
                />
                <View style={styles.commentCount}>
                  <View style={styles.statItem}>
                    <Ionicons
                      name="chatbubble-outline"
                      size={15}
                      color={colors.brand.jadeGreen}
                    />
                    <Text style={styles.commentCountText}>
                      {post.commentsCount ?? post.comments_count ?? 0} bình luận
                    </Text>
                  </View>
                </View>
              </View>
            );
          })
          )}

          {loadMoreError && (
            <View style={styles.inlineErrorRow}>
              <Text style={styles.errorText}>{loadMoreError}</Text>
              <Pressable onPress={handleLoadMore} style={styles.retryBtn}>
                <Text style={styles.retryBtnText}>Thử lại</Text>
              </Pressable>
            </View>
          )}

          {hasMore ? (
            <Pressable
              disabled={loadingMore}
              onPress={handleLoadMore}
              style={[styles.loadMoreBtn, loadingMore && { opacity: 0.65 }]}
            >
              {loadingMore ? (
                <ActivityIndicator size="small" color={colors.brand.jadeGreen} />
              ) : (
                <Text style={styles.loadMoreText}>Xem thêm bài viết</Text>
              )}
            </Pressable>
          ) : (
            <Text style={styles.endOfFeed}>Đã hiển thị tất cả bài viết</Text>
          )}
        </View>
      )}

      <PostCommentsSheet
        post={activeCommentsPost}
        onClose={() => setActiveCommentsPost(null)}
        onCommentsCountChanged={(targetPostId, nextCount) => {
          setPosts((prev) => {
            const target = prev.find((item) => item.id === targetPostId);
            if (
              !target ||
              (target.commentsCount === nextCount &&
                target.comments_count === nextCount)
            ) {
              return prev;
            }
            return prev.map((item) =>
              item.id === targetPostId
                ? {
                    ...item,
                    commentsCount: nextCount,
                    comments_count: nextCount,
                  }
                : item
            );
          });
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { gap: 12, marginTop: 4 },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  heading: {
    fontSize: 21,
    fontWeight: '700',
    color: colors.brand.deepGreen,
    fontFamily: SERIF_FONT,
  },
  sortSwitch: {
    flexDirection: 'row',
    backgroundColor: colors.surface.parchment,
    borderRadius: radii.pill,
    padding: 3,
    gap: 2,
  },
  sortPill: {
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: radii.pill,
  },
  sortPillActive: {
    backgroundColor: colors.surface.white,
    ...SOFT_SHADOW,
  },
  sortPillText: {
    fontSize: 13.5,
    fontWeight: '600',
    color: colors.text.secondary,
  },
  sortPillTextActive: {
    color: colors.brand.deepGreen,
    fontWeight: '700',
  },
  list: { gap: 12 },
  card: {
    backgroundColor: colors.surface.white,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#E6DEC5',
    padding: 14,
    gap: 10,
    ...SOFT_SHADOW,
  },
  cardContent: { gap: 10 },
  commentCount: {
    alignSelf: 'flex-end',
    paddingTop: 2,
  },
  authorRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  avatar: { width: 38, height: 38, borderRadius: 19 },
  avatarFallback: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.surface.parchment,
    alignItems: 'center',
    justifyContent: 'center',
  },
  authorNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'wrap',
  },
  authorName: {
    fontSize: 15.5,
    fontWeight: '700',
    color: colors.brand.deepGreen,
  },
  artisanBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: colors.brand.goldSoft,
    borderRadius: radii.pill,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  artisanBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.brand.deepGreen,
  },
  timestamp: { fontSize: 13, color: colors.text.secondary, marginTop: 1 },
  tagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    flexWrap: 'wrap',
  },
  locationTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    flexShrink: 1,
  },
  locationTagText: {
    fontSize: 13.5,
    fontWeight: '600',
    color: colors.brand.jadeGreen,
  },
  verifiedTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#EAF3EE',
    borderRadius: radii.pill,
    paddingHorizontal: 9,
    paddingVertical: 3,
  },
  verifiedTagText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.brand.jadeGreen,
  },
  postTitle: {
    fontSize: 17.5,
    fontWeight: '700',
    color: colors.brand.deepGreen,
    fontFamily: SERIF_FONT,
    lineHeight: 24,
  },
  postExcerpt: {
    fontSize: 15.5,
    color: colors.text.primary,
    lineHeight: 23,
  },
  postImage: {
    width: '100%',
    height: 176,
    borderRadius: 14,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: '#EFE9D6',
    paddingTop: 10,
  },
  footerLeft: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  statItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  statText: { fontSize: 13.5, fontWeight: '600', color: colors.text.secondary },
  loadMoreBtn: {
    minHeight: 46,
    borderRadius: radii.pill,
    borderWidth: 1.5,
    borderColor: colors.brand.jadeGreen,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface.white,
  },
  loadMoreText: {
    fontSize: 14.5,
    fontWeight: '700',
    color: colors.brand.jadeGreen,
  },
  endOfFeed: {
    fontSize: 13.5,
    color: colors.text.secondary,
    textAlign: 'center',
    paddingVertical: 6,
  },
  skeletonCard: {
    backgroundColor: colors.surface.white,
    borderRadius: 18,
    padding: 14,
    gap: 10,
  },
  skeletonLineShort: {
    height: 12,
    width: '45%',
    borderRadius: 6,
    backgroundColor: colors.surface.parchment,
  },
  skeletonLineFull: {
    height: 15,
    width: '90%',
    borderRadius: 7,
    backgroundColor: colors.surface.parchment,
  },
  skeletonImage: {
    height: 140,
    borderRadius: 14,
    backgroundColor: colors.surface.parchment,
  },
  emptyCard: {
    backgroundColor: colors.surface.white,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#E6DEC5',
    padding: 20,
    alignItems: 'center',
    gap: 8,
  },
  emptyText: { fontSize: 13, color: colors.text.secondary, textAlign: 'center' },
  errorText: { fontSize: 13, color: colors.semantic.error, fontWeight: '600' },
  inlineErrorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    backgroundColor: colors.surface.white,
    borderRadius: 14,
    padding: 12,
  },
  retryBtn: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: radii.pill,
    backgroundColor: colors.brand.jadeGreen,
  },
  retryBtnText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: colors.surface.white,
  },
});
