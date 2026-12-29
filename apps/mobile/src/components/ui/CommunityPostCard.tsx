import React, { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, radii } from '@apex/shared';
import type { CommunityPost } from '@/services/api';
import { SERIF_FONT, SOFT_SHADOW } from './HeritageDecorations';
import { PostActionBar } from './PostActionBar';
import { PostCommentsSheet } from './PostCommentsSheet';

export function CommunityPostCard({ post }: { post: CommunityPost }) {
  const router = useRouter();
  const imageUrl = post.media[0]?.url;
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [commentsCountOverride, setCommentsCountOverride] = useState<
    number | null
  >(null);
  const displayCommentsCount = commentsCountOverride ?? post.comments_count ?? 0;

  return (
    <View style={[styles.card, SOFT_SHADOW]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Mở bài viết: ${post.title}`}
        onPress={() =>
          router.push({ pathname: '/posts/[postId]', params: { postId: post.id } })
        }
        style={styles.content}
      >
        <View style={styles.authorRow}>
          {post.author.avatarUrl ? (
            <Image source={{ uri: post.author.avatarUrl }} style={styles.avatar} />
          ) : (
            <View style={[styles.avatar, styles.avatarFallback]}>
              <Text style={styles.avatarInitial}>{post.author.fullName.slice(0, 1)}</Text>
            </View>
          )}
          <View style={styles.authorText}>
            <Text style={styles.authorName}>{post.author.fullName}</Text>
            <Text style={styles.postMeta}>
              {post.village
                ? `${post.village.name} • ${post.village.province}`
                : 'Cộng đồng Apex'}
            </Text>
          </View>
          {post.author.isVerifiedArtisan || post.author.role === 'ARTISAN' ? (
            <Text style={styles.roleBadge}>
              {post.author.isVerifiedArtisan ? 'Nghệ nhân xác thực' : 'Nghệ nhân'}
            </Text>
          ) : null}
        </View>
        <Text numberOfLines={2} style={styles.title}>
          {post.title}
        </Text>
        <Text numberOfLines={3} style={styles.body}>
          {post.content}
        </Text>
        {imageUrl ? (
          <Image
            source={{ uri: imageUrl }}
            accessibilityLabel={post.media[0]?.caption ?? post.title}
            style={styles.image}
          />
        ) : null}
      </Pressable>
      <PostActionBar
        postId={post.id}
        likesCount={post.likes_count}
        isLiked={post.is_liked}
        isBookmarked={post.is_bookmarked}
      />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Xem và viết bình luận, ${displayCommentsCount} bình luận`}
        onPress={() => setCommentsOpen(true)}
        style={({ pressed }) => [
          styles.commentLink,
          pressed && styles.commentLinkPressed,
        ]}
      >
        <Ionicons
          name="chatbubble-outline"
          size={15}
          color={colors.brand.jadeGreen}
        />
        <Text style={styles.commentLinkText}>
          {displayCommentsCount} bình luận
        </Text>
      </Pressable>
      <PostCommentsSheet
        post={
          commentsOpen
            ? {
                id: post.id,
                title: post.title,
                authorId: post.author.id,
                likesCount: post.likes_count,
                commentsCount: displayCommentsCount,
              }
            : null
        }
        onClose={() => setCommentsOpen(false)}
        onCommentsCountChanged={(_id, nextCount) =>
          setCommentsCountOverride(nextCount)
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface.white,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    borderRadius: 18,
    padding: 14,
    gap: 10,
  },
  content: { gap: 9 },
  authorRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  avatar: { width: 42, height: 42, borderRadius: 21 },
  avatarFallback: {
    backgroundColor: colors.surface.parchment,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitial: { color: colors.brand.deepGreen, fontWeight: '700' },
  authorText: { flex: 1, gap: 2 },
  authorName: { color: colors.brand.deepGreen, fontSize: 14, fontWeight: '700' },
  postMeta: { color: colors.text.secondary, fontSize: 12 },
  roleBadge: {
    color: colors.brand.deepGreen,
    backgroundColor: colors.brand.goldSoft,
    borderRadius: radii.pill,
    overflow: 'hidden',
    paddingHorizontal: 9,
    paddingVertical: 4,
    fontSize: 11,
    fontWeight: '600',
  },
  title: {
    color: colors.brand.deepGreen,
    fontFamily: SERIF_FONT,
    fontSize: 17,
    fontWeight: '700',
    lineHeight: 23,
  },
  body: { color: colors.text.primary, fontSize: 14, lineHeight: 20 },
  image: { width: '100%', height: 190, borderRadius: 14 },
  commentLink: {
    alignSelf: 'flex-end',
    minHeight: 36,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radii.pill,
  },
  commentLinkPressed: {
    backgroundColor: colors.surface.parchment,
    opacity: 0.85,
  },
  commentLinkText: {
    color: colors.brand.jadeGreen,
    fontSize: 12.5,
    fontWeight: '600',
  },
});
