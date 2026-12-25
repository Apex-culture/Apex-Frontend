import React from 'react';
import {
  ActivityIndicator,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { colors } from '@apex/shared';
import { ApexHeader, PostActionBar } from '@/components/ui';
import { usePostQuery } from '@/hooks/queries/useApiQueries';
import { safeBack } from '@/utils/navigation';

export default function CommunityPostDetailScreen() {
  const { postId } = useLocalSearchParams<{ postId: string }>();
  const router = useRouter();
  const postQuery = usePostQuery(postId);
  const post = postQuery.data;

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
              ) : null}
              <View>
                <Text style={styles.authorName}>{post.author.fullName}</Text>
                <Text style={styles.meta}>
                  {post.village
                    ? `${post.village.name} • ${post.village.province}`
                    : 'Cộng đồng Apex'}
                </Text>
              </View>
            </View>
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
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surface.cream },
  scroll: { padding: 16, paddingBottom: 32 },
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
  authorName: { color: colors.brand.deepGreen, fontSize: 15, fontWeight: '700' },
  meta: { color: colors.text.secondary, fontSize: 12, marginTop: 3 },
  title: { color: colors.brand.deepGreen, fontSize: 22, fontWeight: '700' },
  image: { width: '100%', height: 220, borderRadius: 14 },
  body: { color: colors.text.primary, fontSize: 15, lineHeight: 23 },
});
