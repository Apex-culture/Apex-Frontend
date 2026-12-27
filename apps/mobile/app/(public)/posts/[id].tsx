import React, { useCallback, useEffect, useState } from 'react';
import {
  Image,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, radii } from '@apex/shared';
import {
  HeritageMobileCanvas,
  PrimaryButton,
  SERIF_FONT,
  SOFT_SHADOW,
} from '@/components/ui';
import {
  FALLBACK_FEED_POSTS,
  PostService,
  REGION_LABELS,
  type PostFeedItemDto,
} from '@/services/api/post.service';
import { safeBack } from '@/utils/navigation';

export default function PostDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [post, setPost] = useState<PostFeedItemDto | null>(null);
  const [status, setStatus] = useState<'loading' | 'loaded' | 'not_found' | 'error'>(
    'loading',
  );
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const loadPost = useCallback(async () => {
    if (!id) {
      setStatus('not_found');
      return;
    }

    setStatus('loading');
    const sampleMatch = FALLBACK_FEED_POSTS.find((p) => p.id === id);
    if (sampleMatch) {
      setPost(sampleMatch);
      setStatus('loaded');
      return;
    }

    try {
      const data = await PostService.getPostById(id);
      if (!data) {
        setStatus('not_found');
        return;
      }
      setPost(data);
      setStatus('loaded');
    } catch (err: unknown) {
      const maybeStatus = (err as { status?: number })?.status;
      if (maybeStatus === 404) {
        setStatus('not_found');
      } else {
        setStatus('error');
      }
    }
  }, [id]);

  useEffect(() => {
    let active = true;

    (async () => {
      if (!id) {
        if (active) setStatus('not_found');
        return;
      }

      const sampleMatch = FALLBACK_FEED_POSTS.find((p) => p.id === id);
      if (sampleMatch) {
        if (active) {
          setPost(sampleMatch);
          setStatus('loaded');
        }
        return;
      }

      try {
        const data = await PostService.getPostById(id);
        if (!active) return;
        if (!data) {
          setStatus('not_found');
          return;
        }
        setPost(data);
        setStatus('loaded');
      } catch (err: unknown) {
        if (!active) return;
        const maybeStatus = (err as { status?: number })?.status;
        if (maybeStatus === 404) {
          setStatus('not_found');
        } else {
          setStatus('error');
        }
      }
    })();

    return () => {
      active = false;
    };
  }, [id]);

  const handleShare = async () => {
    if (!post) return;
    const shareUrl = `https://apex-culture.vn/posts/${encodeURIComponent(post.id)}`;
    if (
      Platform.OS === 'web' &&
      typeof navigator !== 'undefined' &&
      navigator.clipboard?.writeText
    ) {
      try {
        await navigator.clipboard.writeText(shareUrl);
      } catch {
        // Toast still communicates link action cleanly
      }
    }
    setToastMessage('Đã sao chép liên kết bài viết');
    setTimeout(() => setToastMessage(null), 2500);
  };

  const regionLabel = post?.village?.region
    ? REGION_LABELS[post.village.region]
    : undefined;

  return (
    <HeritageMobileCanvas showTopClouds={false} showBottomWaves>
      <SafeAreaView style={styles.safe}>
        {/* Header Bar matching mobile-post-detail-comments.png */}
        <View style={styles.header}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Quay lại"
            onPress={() => safeBack(router)}
            style={styles.iconBtn}
          >
            <Ionicons
              name="chevron-back"
              size={22}
              color={colors.brand.deepGreen}
            />
          </Pressable>
          <Text style={styles.headerTitle}>Bài viết cộng đồng</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Chia sẻ bài viết"
            onPress={handleShare}
            style={styles.iconBtn}
          >
            <Ionicons
              name="share-social-outline"
              size={20}
              color={colors.brand.deepGreen}
            />
          </Pressable>
        </View>

        <ScrollView contentContainerStyle={styles.scroll}>
          {status === 'loading' && (
            <View style={styles.card}>
              <View style={styles.skelShort} />
              <View style={styles.skelFull} />
              <View style={styles.skelImg} />
              <View style={styles.skelFull} />
            </View>
          )}

          {status === 'not_found' && (
            <View style={styles.stateCard}>
              <Ionicons
                name="document-text-outline"
                size={36}
                color={colors.text.secondary}
              />
              <Text style={styles.stateTitle}>Không tìm thấy bài viết</Text>
              <Text style={styles.stateSub}>
                Bài viết có thể đã bị xóa hoặc đang ở chế độ riêng tư.
              </Text>
              <PrimaryButton
                label="Về trang chủ"
                onPress={() => router.replace('/(tabs)')}
              />
            </View>
          )}

          {status === 'error' && (
            <View style={styles.stateCard}>
              <Ionicons
                name="cloud-offline-outline"
                size={36}
                color={colors.semantic.error}
              />
              <Text style={styles.stateTitle}>Không thể tải bài viết</Text>
              <PrimaryButton label="Thử lại" onPress={loadPost} />
            </View>
          )}

          {status === 'loaded' && post && (
            <>
              <View style={styles.card}>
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
                        size={18}
                        color={colors.brand.jadeGreen}
                      />
                    </View>
                  )}
                  <View style={{ flex: 1 }}>
                    <View style={styles.authorNameRow}>
                      <Text style={styles.authorName}>
                        {post.author.fullName}
                      </Text>
                      {post.author.isVerifiedArtisan && (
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
                      )}
                    </View>
                    {post.publishedAt && (
                      <Text style={styles.timestamp}>
                        {new Date(post.publishedAt).toLocaleDateString('vi-VN')}
                      </Text>
                    )}
                  </View>
                </View>

                <View style={styles.tagRow}>
                  {post.village && (
                    <Pressable
                      onPress={() =>
                        router.push(`/villages/${post.village!.slug}`)
                      }
                      style={styles.villageTag}
                    >
                      <Ionicons
                        name="location-outline"
                        size={14}
                        color={colors.brand.jadeGreen}
                      />
                      <Text style={styles.villageTagText}>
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
                      <Text style={styles.verifiedTagText}>
                        Thông tin đã xác thực
                      </Text>
                    </View>
                  )}
                </View>

                <Text style={styles.title}>{post.title}</Text>

                {post.media?.map((m) => (
                  <Image
                    key={m.id}
                    source={{ uri: m.url }}
                    style={styles.heroImg}
                  />
                ))}

                <Text style={styles.body}>{post.content}</Text>

                {/* Shared Action Bar Slot (REQ_12 / AV-19) */}
                <View style={styles.actionBar}>
                  <View style={styles.actionItem}>
                    <Ionicons
                      name="heart-outline"
                      size={18}
                      color={colors.semantic.error}
                    />
                    <Text style={styles.actionText}>
                      {post.likesCount ?? 0} Thích
                    </Text>
                  </View>
                  <View style={styles.actionItem}>
                    <Ionicons
                      name="bookmark-outline"
                      size={18}
                      color={colors.brand.deepGreen}
                    />
                    <Text style={styles.actionText}>Lưu</Text>
                  </View>
                  <Pressable onPress={handleShare} style={styles.actionItem}>
                    <Ionicons
                      name="share-social-outline"
                      size={18}
                      color={colors.brand.deepGreen}
                    />
                    <Text style={styles.actionText}>Chia sẻ</Text>
                  </Pressable>
                </View>
              </View>

              {/* Comments Section Slot (REQ_11 / AV-18) */}
              <View style={styles.commentsCard}>
                <Text style={styles.commentsHeading}>
                  Bình luận ({post.commentsCount ?? 0})
                </Text>
                <Text style={styles.commentsHint}>
                  Khu vực bình luận cộng đồng sẽ được tích hợp từ module AV-18.
                </Text>
              </View>
            </>
          )}
        </ScrollView>

        {toastMessage && (
          <View style={styles.toast} pointerEvents="none">
            <Ionicons
              name="checkmark-circle"
              size={17}
              color={colors.brand.gold}
            />
            <Text style={styles.toastText}>{toastMessage}</Text>
          </View>
        )}
      </SafeAreaView>
    </HeritageMobileCanvas>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, zIndex: 2 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  iconBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: colors.surface.white,
    borderWidth: 1,
    borderColor: '#E6DEC5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 19,
    fontWeight: '700',
    color: colors.brand.deepGreen,
    fontFamily: SERIF_FONT,
  },
  scroll: { padding: 16, gap: 14, paddingBottom: 72 },
  card: {
    backgroundColor: colors.surface.white,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E6DEC5',
    padding: 16,
    gap: 12,
    ...SOFT_SHADOW,
  },
  authorRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  avatar: { width: 42, height: 42, borderRadius: 21 },
  avatarFallback: {
    width: 42,
    height: 42,
    borderRadius: 21,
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
    fontSize: 14.5,
    fontWeight: '700',
    color: colors.brand.deepGreen,
  },
  artisanBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.brand.goldSoft,
    borderRadius: radii.pill,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  artisanBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.brand.deepGreen,
  },
  timestamp: { fontSize: 12, color: colors.text.secondary, marginTop: 2 },
  tagRow: { flexDirection: 'row', gap: 8, flexWrap: 'wrap', alignItems: 'center' },
  villageTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.surface.parchment,
    borderRadius: radii.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  villageTagText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.brand.jadeGreen,
  },
  verifiedTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#EAF3EE',
    borderRadius: radii.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  verifiedTagText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: colors.brand.jadeGreen,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.brand.deepGreen,
    fontFamily: SERIF_FONT,
    lineHeight: 29,
  },
  heroImg: {
    width: '100%',
    height: 220,
    borderRadius: 16,
  },
  body: {
    fontSize: 15,
    color: colors.text.primary,
    lineHeight: 23,
  },
  actionBar: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    borderTopWidth: 1,
    borderTopColor: '#EFE9D6',
    paddingTop: 12,
    marginTop: 4,
  },
  actionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: 10,
  },
  actionText: {
    fontSize: 13.5,
    fontWeight: '600',
    color: colors.brand.deepGreen,
  },
  commentsCard: {
    backgroundColor: colors.surface.white,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#E6DEC5',
    padding: 16,
    gap: 6,
    ...SOFT_SHADOW,
  },
  commentsHeading: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.brand.deepGreen,
    fontFamily: SERIF_FONT,
  },
  commentsHint: { fontSize: 13, color: colors.text.secondary, lineHeight: 19 },
  stateCard: {
    backgroundColor: colors.surface.white,
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    gap: 10,
    ...SOFT_SHADOW,
  },
  stateTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.brand.deepGreen,
    fontFamily: SERIF_FONT,
  },
  stateSub: {
    fontSize: 13.5,
    color: colors.text.secondary,
    textAlign: 'center',
  },
  skelShort: {
    height: 14,
    width: '45%',
    borderRadius: 7,
    backgroundColor: colors.surface.parchment,
  },
  skelFull: {
    height: 16,
    width: '92%',
    borderRadius: 8,
    backgroundColor: colors.surface.parchment,
  },
  skelImg: {
    height: 200,
    borderRadius: 16,
    backgroundColor: colors.surface.parchment,
  },
  toast: {
    position: 'absolute',
    bottom: 24,
    alignSelf: 'center',
    backgroundColor: colors.brand.deepGreen,
    borderRadius: radii.pill,
    paddingHorizontal: 16,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    zIndex: 30,
    ...SOFT_SHADOW,
  },
  toastText: {
    fontSize: 13.5,
    fontWeight: '600',
    color: colors.surface.white,
  },
});
