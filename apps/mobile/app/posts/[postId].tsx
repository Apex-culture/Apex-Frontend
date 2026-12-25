import React from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { colors } from '@apex/shared';
import { Ionicons } from '@expo/vector-icons';
import { ApexHeader, PostActionBar } from '@/components/ui';
import { usePostQuery } from '@/hooks/queries/useApiQueries';
import type { CommunityPost } from '@/services/api';
import {
  FALLBACK_FEED_POSTS,
  REGION_LABELS,
  type PostFeedItemDto,
} from '@/services/api/post.service';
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
  const { postId } = useLocalSearchParams<{ postId: string }>();
  const router = useRouter();
  const fallbackPost = FALLBACK_FEED_POSTS.find((item) => item.id === postId);
  const postQuery = usePostQuery(postId, !fallbackPost);
  const post = postQuery.data ?? (fallbackPost ? toCommunityPost(fallbackPost) : null);
  const region = fallbackPost?.village?.region
    ? REGION_LABELS[fallbackPost.village.region]
    : undefined;

  return (
    <View style={styles.screen}>
      <ApexHeader title="Bài viết cộng đồng" onBack={() => safeBack(router, '/(tabs)')} />
      {postQuery.isLoading ? (
        <View style={styles.state}>
          <ActivityIndicator color={colors.brand.jadeGreen} />
          <Text style={styles.stateText}>Đang tải bài viết...</Text>
        </View>
      ) : postQuery.isError ? (
        <View style={styles.state}>
          <Text style={styles.stateText}>Không thể tải bài viết. Vui lòng thử lại.</Text>
          <Text
            accessibilityRole="button"
            onPress={() => void postQuery.refetch()}
            style={styles.retry}
          >
            Thử lại
          </Text>
        </View>
      ) : !post ? (
        <View style={styles.state}>
          <Text style={styles.stateText}>Bài viết không còn khả dụng.</Text>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.scroll}>
          <View style={styles.post}>
            <View style={styles.authorRow}>
              {post.author.avatarUrl ? (
                <Image source={{ uri: post.author.avatarUrl }} style={styles.avatar} />
              ) : (
                <View style={[styles.avatar, styles.avatarFallback]}>
                  <Text style={styles.avatarInitial}>
                    {post.author.fullName.slice(0, 1)}
                  </Text>
                </View>
              )}
              <View style={{ flex: 1 }}>
                <View style={styles.authorNameRow}>
                  <Text style={styles.authorName}>{post.author.fullName}</Text>
                  {fallbackPost?.author.isVerifiedArtisan && (
                    <View style={styles.artisanBadge}>
                      <Ionicons name="star" size={11} color={colors.brand.gold} />
                      <Text style={styles.artisanBadgeText}>Nghệ nhân xác thực</Text>
                    </View>
                  )}
                </View>
                <Text style={styles.meta}>
                  {post.publishedAt
                    ? new Date(post.publishedAt).toLocaleDateString('vi-VN')
                    : 'Cộng đồng Apex'}
                </Text>
              </View>
            </View>
            {post.village && (
              <Pressable
                onPress={() => router.push(`/villages/${post.village!.slug}`)}
                style={styles.villageTag}
              >
                <Ionicons
                  name="location-outline"
                  size={14}
                  color={colors.brand.jadeGreen}
                />
                <Text style={styles.villageTagText}>
                  {post.village.name}
                  {region ? ` • ${region}` : ` • ${post.village.province}`}
                </Text>
              </Pressable>
            )}
            {fallbackPost?.isVerified && (
              <View style={styles.verifiedTag}>
                <Ionicons
                  name="checkmark-circle"
                  size={14}
                  color={colors.brand.jadeGreen}
                />
                <Text style={styles.verifiedTagText}>Thông tin đã xác thực</Text>
              </View>
            )}
            <Text style={styles.title}>{post.title}</Text>
            {post.media.map((media) => (
              <Image
                key={media.id}
                source={{ uri: media.url }}
                accessibilityLabel={media.caption ?? post.title}
                style={styles.image}
              />
            ))}
            <Text style={styles.body}>{post.content}</Text>
            <PostActionBar
              postId={post.id}
              likesCount={post.likes_count}
              isLiked={post.is_liked}
              isBookmarked={post.is_bookmarked}
            />
          </View>
          <View style={styles.comments}>
            <Text style={styles.commentsTitle}>Bình luận ({post.comments_count})</Text>
            <Text style={styles.meta}>
              Khu vực bình luận cộng đồng sẽ được tích hợp trong bản phát hành tiếp theo.
            </Text>
          </View>
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surface.cream },
  scroll: { padding: 16, paddingBottom: 32, gap: 12 },
  state: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    padding: 24,
  },
  stateText: { color: colors.text.secondary, fontSize: 14, textAlign: 'center' },
  retry: { color: colors.brand.jadeGreen, fontWeight: '700', padding: 10 },
  post: {
    backgroundColor: colors.surface.white,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    borderRadius: 18,
    padding: 16,
    gap: 14,
  },
  authorRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.surface.parchment,
  },
  avatarFallback: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface.parchment,
  },
  avatarInitial: { color: colors.brand.deepGreen, fontWeight: '700' },
  authorNameRow: { flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' },
  artisanBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.brand.goldSoft,
    borderRadius: 16,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  artisanBadgeText: { color: colors.brand.deepGreen, fontSize: 10.5, fontWeight: '700' },
  villageTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    alignSelf: 'flex-start',
    backgroundColor: colors.surface.parchment,
    borderRadius: 16,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  villageTagText: { color: colors.brand.jadeGreen, fontSize: 12, fontWeight: '700' },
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
  verifiedTagText: { color: colors.brand.jadeGreen, fontSize: 11.5, fontWeight: '700' },
  authorName: { color: colors.brand.deepGreen, fontSize: 15, fontWeight: '700' },
  meta: { color: colors.text.secondary, fontSize: 12, marginTop: 3 },
  title: { color: colors.brand.deepGreen, fontSize: 22, fontWeight: '700' },
  image: { width: '100%', height: 220, borderRadius: 14 },
  body: { color: colors.text.primary, fontSize: 15, lineHeight: 23 },
  comments: {
    backgroundColor: colors.surface.white,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    borderRadius: 18,
    padding: 16,
    gap: 6,
  },
  commentsTitle: { color: colors.brand.deepGreen, fontSize: 17, fontWeight: '700' },
});
