import React from 'react';
import {
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, radii } from '@apex/shared';
import { useFloatingTabBarSpacing } from '@/components/ui/useFloatingTabBarSpacing';
import {
  HeritageMobileCanvas,
  SERIF_FONT,
  SOFT_SHADOW,
} from '@/components/ui/HeritageDecorations';
import { SocialFeedSection } from '@/components/feed/SocialFeedSection';
import { useMobileStore } from '@/services/MobileStoreContext';

export default function FeedTabScreen() {
  const router = useRouter();
  const { bottomOffset, contentPaddingBottom } = useFloatingTabBarSpacing();
  const { requireAuth } = useMobileStore();
  const fabBottom = bottomOffset + 74;

  const handleCreatePost = () => {
    requireAuth(
      'Đăng nhập để chia sẻ câu chuyện, hình ảnh và kinh nghiệm tham quan làng nghề cùng cộng đồng Apex.',
      () => router.push('/contribute/new')
    );
  };

  return (
    <HeritageMobileCanvas showTopClouds showBottomWaves>
      <SafeAreaView style={styles.safe}>
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={[
            styles.scroll,
            { paddingBottom: Math.max(152, contentPaddingBottom) },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.titleBlock}>
            <Text style={styles.pageTitle}>Bảng tin cộng đồng</Text>
            <Text style={styles.pageSub}>
              Câu chuyện trải nghiệm & chia sẻ từ nghệ nhân khắp 3 miền
            </Text>
          </View>

          <SocialFeedSection />
        </ScrollView>

        {/* Floating "+ Đăng bài" pill button (matching mobile-home-social-feed.png) */}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Đăng bài mới"
          onPress={handleCreatePost}
          style={[styles.fabWrap, { bottom: fabBottom }]}
        >
          <View style={styles.fabPill}>
            <Ionicons name="add" size={20} color={colors.surface.white} />
            <Text style={styles.fabText}>Đăng bài</Text>
          </View>
        </Pressable>
      </SafeAreaView>
    </HeritageMobileCanvas>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    zIndex: 2,
    ...(Platform.OS === 'web' ? { minHeight: 0 } : {}),
  },
  scrollView: {
    flex: 1,
    ...(Platform.OS === 'web' ? { minHeight: 0 } : {}),
  },
  scroll: {
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 152,
    gap: 12,
  },
  titleBlock: { gap: 3, marginBottom: 2 },
  pageTitle: {
    fontSize: 23,
    fontWeight: '700',
    color: colors.brand.deepGreen,
    fontFamily: SERIF_FONT,
  },
  pageSub: {
    fontSize: 13,
    color: colors.text.secondary,
  },
  fabWrap: {
    position: 'absolute',
    right: 16,
    zIndex: 20,
  },
  fabPill: {
    height: 48,
    borderRadius: radii.pill,
    backgroundColor: colors.brand.jadeGreen,
    borderWidth: 1.5,
    borderColor: colors.brand.gold,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 18,
    ...SOFT_SHADOW,
  },
  fabText: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.surface.white,
  },
});
