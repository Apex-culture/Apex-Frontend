import React, { useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { colors, radii } from '@apex/shared';
import { ApexHeader, CommunityPostCard, PrimaryButton } from '@/components/ui';
import {
  useBookmarksQuery,
  useToggleBookmarkMutation,
} from '@/hooks/queries/useApiQueries';
import type { BookmarkTargetType } from '@/services/api';
import { useMobileStore } from '@/services/MobileStoreContext';
import { safeBack } from '@/utils/navigation';

export default function SavedCollectionScreen() {
  const router = useRouter();
  const { isAuthenticated } = useMobileStore();
  const [targetType, setTargetType] = useState<BookmarkTargetType>('CRAFT_VILLAGE');
  const bookmarksQuery = useBookmarksQuery(targetType, isAuthenticated);
  const toggleBookmark = useToggleBookmarkMutation();
  const pages = bookmarksQuery.data?.pages ?? [];
  const counts = pages[0]?.counts;
  const items = pages.flatMap((page) => page.items);

  return (
    <View style={styles.screen}>
      <ApexHeader title="Đã lưu" onBack={() => safeBack(router, '/(tabs)/profile')} />
      {!isAuthenticated ? (
        <View style={styles.state}>
          <Text style={styles.stateTitle}>Đăng nhập để xem nội dung đã lưu</Text>
          <Text style={styles.stateText}>
            Bài viết và làng nghề yêu thích sẽ được đồng bộ trong hồ sơ của bạn.
          </Text>
          <PrimaryButton
            label="Đăng nhập"
            onPress={() => router.push('/(auth)/login')}
            style={{ marginTop: 8 }}
          />
        </View>
      ) : (
        <>
          <View style={styles.tabs}>
            {(
              [
                ['CRAFT_VILLAGE', `Làng nghề (${counts?.villages ?? 0})`],
                ['POST', `Bài viết (${counts?.posts ?? 0})`],
              ] as const
            ).map(([type, label]) => (
              <Pressable
                key={type}
                onPress={() => setTargetType(type)}
                style={[styles.tab, targetType === type && styles.tabActive]}
              >
                <Text
                  style={[styles.tabText, targetType === type && styles.tabTextActive]}
                >
                  {label}
                </Text>
              </Pressable>
            ))}
          </View>
          {bookmarksQuery.isLoading ? (
            <View style={styles.state}>
              <ActivityIndicator color={colors.brand.jadeGreen} />
              <Text style={styles.stateText}>Đang tải nội dung đã lưu...</Text>
            </View>
          ) : bookmarksQuery.isError ? (
            <View style={styles.state}>
              <Text style={styles.stateText}>
                Không thể tải nội dung đã lưu. Vui lòng thử lại.
              </Text>
              <Pressable onPress={() => void bookmarksQuery.refetch()}>
                <Text style={styles.retry}>Thử lại</Text>
              </Pressable>
            </View>
          ) : items.length ? (
            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.list}
            >
              {items.map((item) =>
                item.targetType === 'POST' && item.post ? (
                  <CommunityPostCard key={item.targetId} post={item.post} />
                ) : item.targetType === 'CRAFT_VILLAGE' && item.village ? (
                  <View key={item.targetId} style={styles.villageCard}>
                    <Pressable
                      accessibilityRole="button"
                      onPress={() => router.push(`/villages/${item.village?.slug}`)}
                      style={styles.villageLink}
                    >
                      {item.village.thumbnailUrl ? (
                        <Image
                          source={{ uri: item.village.thumbnailUrl }}
                          style={styles.thumbnail}
                        />
                      ) : null}
                      <View style={styles.villageText}>
                        <Text style={styles.villageName}>{item.village.name}</Text>
                        <Text style={styles.subText}>{item.village.province}</Text>
                      </View>
                    </Pressable>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`Bỏ lưu ${item.village.name}`}
                      disabled={toggleBookmark.isPending}
                      onPress={() =>
                        toggleBookmark.mutate({
                          targetType: 'CRAFT_VILLAGE',
                          targetId: item.targetId,
                          isBookmarked: true,
                        })
                      }
                      style={styles.bookmarkButton}
                    >
                      <Text style={styles.bookmarkText}>Đã lưu</Text>
                    </Pressable>
                  </View>
                ) : null
              )}
              {bookmarksQuery.hasNextPage ? (
                <PrimaryButton
                  label="Tải thêm"
                  loading={bookmarksQuery.isFetchingNextPage}
                  onPress={() => void bookmarksQuery.fetchNextPage()}
                />
              ) : null}
            </ScrollView>
          ) : (
            <View style={styles.state}>
              <Text style={styles.stateTitle}>
                {targetType === 'POST'
                  ? 'Bạn chưa lưu bài viết nào'
                  : 'Bạn chưa lưu làng nghề nào'}
              </Text>
              <Text style={styles.stateText}>
                {targetType === 'POST'
                  ? 'Lưu những câu chuyện muốn xem lại sau.'
                  : 'Lưu những điểm đến muốn khám phá sau.'}
              </Text>
              <PrimaryButton
                label={
                  targetType === 'POST'
                    ? 'Khám phá bảng tin'
                    : 'Khám phá bản đồ làng nghề'
                }
                onPress={() =>
                  router.push(targetType === 'POST' ? '/(tabs)' : '/(tabs)/map')
                }
                style={{ marginTop: 8 }}
              />
            </View>
          )}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.surface.cream,
    paddingHorizontal: 16,
    paddingBottom: 20,
  },
  tabs: {
    flexDirection: 'row',
    gap: 8,
    paddingVertical: 12,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 44,
    borderRadius: radii.pill,
    borderColor: colors.border.subtle,
    borderWidth: 1,
    backgroundColor: colors.surface.white,
    paddingHorizontal: 8,
  },
  tabActive: {
    backgroundColor: colors.brand.jadeGreen,
    borderColor: colors.brand.jadeGreen,
  },
  tabText: { color: colors.brand.deepGreen, fontSize: 13, fontWeight: '600' },
  tabTextActive: { color: colors.surface.white },
  list: { gap: 12 },
  state: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    padding: 24,
  },
  stateTitle: {
    color: colors.brand.deepGreen,
    fontSize: 16,
    fontWeight: '700',
    textAlign: 'center',
  },
  stateText: {
    color: colors.text.secondary,
    fontSize: 13,
    lineHeight: 19,
    textAlign: 'center',
  },
  retry: { color: colors.brand.jadeGreen, fontWeight: '700', padding: 8 },
  villageCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.surface.white,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    borderRadius: 16,
    padding: 12,
  },
  villageLink: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 },
  thumbnail: { width: 64, height: 56, borderRadius: 12 },
  villageText: { flex: 1, gap: 3 },
  villageName: { color: colors.brand.deepGreen, fontSize: 15, fontWeight: '700' },
  subText: { color: colors.text.secondary, fontSize: 12 },
  bookmarkButton: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  bookmarkText: {
    color: colors.brand.jadeGreen,
    fontWeight: '700',
    fontSize: 12,
  },
});
