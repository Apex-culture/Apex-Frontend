import React, { useRef, useState } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, radii } from '@apex/shared';
import { useFloatingTabBarSpacing } from '@/components/ui/useFloatingTabBarSpacing';
import {
  BackToTopPill,
  HeritageMobileCanvas,
  SERIF_FONT,
  SOFT_SHADOW,
} from '@/components/ui';
import { SocialFeedSection } from '@/components/feed/SocialFeedSection';
import { useMobileStore } from '@/services/MobileStoreContext';

export default function FeedTabScreen() {
  const router = useRouter();
  const { bottomOffset, contentPaddingBottom } = useFloatingTabBarSpacing();
  const { requireAuth } = useMobileStore();
  const fabBottom = bottomOffset + 74;
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView> | null>(null);
  const [showBackTop, setShowBackTop] = useState(false);

  const handleCreatePost = () => {
    requireAuth(
      'Đăng nhập để chia sẻ câu chuyện, hình ảnh và kinh nghiệm tham quan làng nghề cùng cộng đồng Apex.',
      () => router.push('/posts/create')
    );
  };

  return (
    <HeritageMobileCanvas showTopClouds showBottomWaves>
      <SafeAreaView style={styles.safe}>
        <ScrollView
          ref={scrollRef}
          style={styles.scrollView}
          contentContainerStyle={[
            styles.scroll,
            { paddingBottom: Math.max(152, contentPaddingBottom) },
          ]}
          scrollEventThrottle={16}
          onScroll={(e) => setShowBackTop(e.nativeEvent.contentOffset.y > 320)}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.headerRow}>
            <View style={styles.titleBlock}>
              <Text style={styles.pageTitle}>Bảng tin cộng đồng</Text>
              <Text style={styles.pageSub}>
                Câu chuyện trải nghiệm & chia sẻ từ nghệ nhân khắp 3 miền
              </Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Đăng bài viết mới"
              onPress={handleCreatePost}
              style={[styles.createBtn, SOFT_SHADOW]}
            >
              <Ionicons
                name="create-outline"
                size={16}
                color={colors.surface.white}
              />
              <Text style={styles.createBtnText}>Đăng bài</Text>
            </Pressable>
          </View>

          <SocialFeedSection />
        </ScrollView>

        <BackToTopPill
          visible={showBackTop}
          onPress={() => scrollRef.current?.scrollTo({ y: 0, animated: true })}
          style={{ bottom: fabBottom }}
        />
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
    paddingBottom: 120,
    gap: 12,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 2,
  },
  titleBlock: {
    flex: 1,
    gap: 3,
  },
  pageTitle: {
    fontSize: 23,
    fontWeight: '700',
    color: colors.brand.deepGreen,
    fontFamily: SERIF_FONT,
  },
  pageSub: {
    fontSize: 13.5,
    color: colors.text.secondary,
  },
  createBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.brand.jadeGreen,
    borderWidth: 1,
    borderColor: colors.brand.gold,
    borderRadius: radii.pill,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  createBtnText: {
    color: colors.surface.white,
    fontSize: 13,
    fontWeight: '700',
  },
});
