import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { colors } from '@apex/shared';
import { Ionicons } from '@expo/vector-icons';
import {
  ApexHeader,
  ImageLightbox,
  PostActionBar,
  PostCommentsSection,
  RichPostText,
  SERIF_FONT,
  SOFT_SHADOW,
  useResponsive,
} from '@/components/ui';
import { usePostQuery } from '@/hooks/queries/useApiQueries';
import type { CommunityPost } from '@/services/api';
import {
  FALLBACK_FEED_POSTS,
  REGION_LABELS,
  type PostFeedItemDto,
} from '@/services/api/post.service';
import { useAppTheme } from '@/theme/useAppTheme';
import { safeBack } from '@/utils/navigation';

function toCommunityPost(post: PostFeedItemDto): CommunityPost {
  return {
    id: post.id,
    title: post.title,
    content: post.content,
    likes_count: post.likesCount,
    comments_count: post.commentsCount,
    is_liked: post.isLiked ?? false,
    is_bookmarked: post.isBookmarked ?? false,
    isVerified: post.isVerified,
    isEdited: post.isEdited,
    publishedAt: post.publishedAt ?? null,
    author: {
      ...post.author,
      avatarUrl: post.author.avatarUrl ?? null,
    },
    village: post.village
      ? {
          id: post.village.id,
          name: post.village.name,
          slug: post.village.slug,
          province: post.village.province,
        }
      : null,
    media:
      post.media?.map((media) => ({
        id: media.id,
        url: media.url,
        caption: media.caption ?? null,
      })) ?? [],
  };
}

export default function CommunityPostDetailScreen() {
  const { postId, focus } = useLocalSearchParams<{
    postId: string;
    focus?: string;
  }>();
  const router = useRouter();
  const theme = useAppTheme();
  const { screenPadding, maxContentWidth, isSmallPhone, isTablet } =
    useResponsive();
  const scrollViewRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const scrolledToCommentsRef = useRef(false);
  const [commentsOffsetY, setCommentsOffsetY] = useState<number | null>(null);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const fallbackPost = FALLBACK_FEED_POSTS.find((item) => item.id === postId);
  const postQuery = usePostQuery(postId, !fallbackPost);
  const post =
    postQuery.data ?? (fallbackPost ? toCommunityPost(fallbackPost) : null);
  const region = fallbackPost?.village?.region
    ? REGION_LABELS[fallbackPost.village.region]
    : undefined;
  const imageHeight = isTablet ? 320 : isSmallPhone ? 190 : 225;
  const shouldFocusComments = focus === 'comments';

  useEffect(() => {
    scrolledToCommentsRef.current = false;
  }, [postId, focus]);

  useEffect(() => {
    if (
      !shouldFocusComments ||
      !post ||
      commentsOffsetY === null ||
      scrolledToCommentsRef.current
    ) {
      return;
    }
    scrolledToCommentsRef.current = true;
    const timer = setTimeout(() => {
      scrollViewRef.current?.scrollTo({
        y: Math.max(0, commentsOffsetY - 12),
        animated: true,
      });
    }, 120);
    return () => clearTimeout(timer);
  }, [shouldFocusComments, post, commentsOffsetY]);

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: theme.surface }]}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View
          style={[
            styles.headerWrap,
            {
              paddingHorizontal: screenPadding,
              maxWidth: maxContentWidth,
            },
          ]}
        >
          <ApexHeader
            title="Bài viết cộng đồng"
            onBack={() => safeBack(router, '/(tabs)')}
          />
        </View>

        {postQuery.isLoading ? (
          <View style={styles.state}>
            <ActivityIndicator color={theme.accent} />
            <Text style={[styles.stateText, { color: theme.textSecondary }]}>
              Đang tải bài viết...
            </Text>
          </View>
        ) : postQuery.isError ? (
          <View style={styles.state}>
            <Text style={[styles.stateText, { color: theme.textSecondary }]}>
              Không thể tải bài viết. Vui lòng thử lại.
            </Text>
            <Text
              accessibilityRole="button"
              onPress={() => void postQuery.refetch()}
              style={[styles.retry, { color: theme.accent }]}
            >
              Thử lại
            </Text>
          </View>
        ) : !post ? (
          <View style={styles.state}>
            <Text style={[styles.stateText, { color: theme.textSecondary }]}>
              Bài viết không còn khả dụng.
            </Text>
          </View>
        ) : (
          <ScrollView
            ref={scrollViewRef}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={[
              styles.scroll,
              {
                paddingHorizontal: screenPadding,
                maxWidth: maxContentWidth,
              },
            ]}
          >
            <View
              style={[
                styles.post,
                SOFT_SHADOW,
                {
                  backgroundColor: theme.surfaceCard,
                  borderColor: theme.border,
                },
              ]}
            >
              <View style={styles.authorRow}>
                {post.author.avatarUrl ? (
                  <Image
                    source={{ uri: post.author.avatarUrl }}
                    style={styles.avatar}
                  />
                ) : (
                  <View
                    style={[
                      styles.avatar,
                      styles.avatarFallback,
                      { backgroundColor: theme.surfaceMuted },
                    ]}
                  >
                    <Text
                      style={[
                        styles.avatarInitial,
                        { color: theme.textPrimary },
                      ]}
                    >
                      {post.author.fullName.slice(0, 1).toUpperCase()}
                    </Text>
                  </View>
                )}
                <View style={styles.flex}>
                  <View style={styles.authorNameRow}>
                    <Text
                      style={[styles.authorName, { color: theme.textPrimary }]}
                    >
                      {post.author.fullName}
                    </Text>
                    {post.author.isVerifiedArtisan ? (
                      <View style={styles.artisanBadge}>
                        <Ionicons
                          name="star"
                          size={11}
                          color={colors.brand.gold}
                        />
                        <Text style={styles.artisanBadgeText}>
                          Nghệ nhân xác thực
                        </Text>
                      </View>
                    ) : null}
                  </View>
                  <Text style={[styles.meta, { color: theme.textSecondary }]}>
                    {post.publishedAt
                      ? new Date(post.publishedAt).toLocaleDateString('vi-VN')
                      : 'Cộng đồng Apex'}
                    {post.isEdited ? ' · Đã chỉnh sửa' : ''}
                  </Text>
                </View>
              </View>

              <View style={styles.tagRow}>
                {post.village ? (
                  <Pressable
                    onPress={() =>
                      router.push(`/villages/${post.village!.slug}`)
                    }
                    style={[
                      styles.villageTag,
                      { backgroundColor: theme.surfaceMuted },
                    ]}
                  >
                    <Ionicons
                      name="location-outline"
                      size={14}
                      color={theme.accent}
                    />
                    <Text
                      style={[styles.villageTagText, { color: theme.accent }]}
                    >
                      {post.village.name}
                      {region ? ` • ${region}` : ` • ${post.village.province}`}
                    </Text>
                  </Pressable>
                ) : null}
                {post.isVerified ? (
                  <View style={styles.verifiedTag}>
                    <Ionicons
                      name="checkmark-circle"
                      size={14}
                      color={colors.brand.jadeGreen}
                    />
                    <Text style={styles.verifiedTagText}>
                      Thông tin đã xác thực
                    </Text>
                  </View>
                ) : null}
              </View>

              <Text
                style={[
                  styles.title,
                  {
                    color: theme.textPrimary,
                    fontSize: isSmallPhone ? 19 : isTablet ? 25 : 22,
                    lineHeight: isSmallPhone ? 26 : isTablet ? 34 : 30,
                  },
                ]}
              >
                {post.title}
              </Text>

              {post.media.map((media, idx) => (
                <Pressable
                  key={media.id}
                  accessibilityRole="button"
                  accessibilityLabel="Phóng to ảnh"
                  onPress={() => setLightboxIndex(idx)}
                >
                  <Image
                    source={{ uri: media.url }}
                    accessibilityLabel={media.caption ?? post.title}
                    style={[styles.image, { height: imageHeight }]}
                  />
                </Pressable>
              ))}

              <RichPostText
                text={post.content}
                style={[
                  styles.body,
                  {
                    color: theme.isDark
                      ? theme.textPrimary
                      : colors.text.primary,
                  },
                ]}
              />

              <PostActionBar
                postId={post.id}
                likesCount={post.likes_count ?? 0}
                isLiked={Boolean(post.is_liked)}
                isBookmarked={Boolean(post.is_bookmarked)}
              />
            </View>

            <View
              onLayout={(event) => {
                setCommentsOffsetY(event.nativeEvent.layout.y);
              }}
            >
              <PostCommentsSection
                key={post.id}
                postId={post.id}
                initialCount={post.comments_count ?? 0}
                disabled={Boolean(fallbackPost)}
                autoFocusComposer={shouldFocusComments}
              />
            </View>
          </ScrollView>
        )}
      </KeyboardAvoidingView>
      <ImageLightbox
        visible={lightboxIndex !== null}
        images={
          post?.media.map((m) => ({
            url: m.url,
            caption: m.caption ?? post.title,
          })) ?? []
        }
        initialIndex={lightboxIndex ?? 0}
        onClose={() => setLightboxIndex(null)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  flex: { flex: 1 },
  headerWrap: {
    width: '100%',
    alignSelf: 'center',
  },
  scroll: {
    width: '100%',
    alignSelf: 'center',
    paddingTop: 8,
    paddingBottom: 36,
    gap: 14,
  },
  state: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    padding: 24,
  },
  stateText: { fontSize: 14, textAlign: 'center' },
  retry: { fontWeight: '700', padding: 10 },
  post: {
    borderWidth: 1,
    borderRadius: 18,
    padding: 16,
    gap: 14,
  },
  authorRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
  },
  avatarFallback: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitial: { fontWeight: '700', fontSize: 16 },
  authorNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'wrap',
  },
  artisanBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.brand.goldSoft,
    borderRadius: 16,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  artisanBadgeText: {
    color: colors.brand.deepGreen,
    fontSize: 10.5,
    fontWeight: '700',
  },
  tagRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  villageTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    alignSelf: 'flex-start',
    borderRadius: 16,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  villageTagText: { fontSize: 12, fontWeight: '700' },
  verifiedTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    alignSelf: 'flex-start',
    backgroundColor: colors.surface.jadeTint,
    borderRadius: 16,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  verifiedTagText: {
    color: colors.brand.jadeGreen,
    fontSize: 11.5,
    fontWeight: '700',
  },
  authorName: { fontSize: 15, fontWeight: '700' },
  meta: { fontSize: 12, marginTop: 3 },
  title: { fontFamily: SERIF_FONT, fontWeight: '700' },
  image: { width: '100%', borderRadius: 14 },
  body: { fontSize: 15, lineHeight: 23 },
});
