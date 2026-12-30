import React, { useRef, useState } from 'react';
import {
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, radii } from '@apex/shared';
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
  const insets = useSafeAreaInsets();
  const { requireAuth } = useMobileStore();
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const [showBackTop, setShowBackTop] = useState(false);
  const fabBottom = Math.max(insets.bottom, 12) + 74;

  const handleCreatePost = () => {
    requireAuth(
      'Đăng nhập để chia sẻ câu chuyện, hình ảnh và kinh nghiệm tham quan làng nghề cùng cộng đồng Apex.',
      () => router.push('/posts/create'),
    );
  };

  return (
    <HeritageMobileCanvas showTopClouds showBottomWaves>
      <SafeAreaView style={styles.safe}>
        <ScrollView
          ref={scrollRef}
          contentContainerStyle={styles.scroll}
          scrollEventThrottle={16}
          onScroll={(e) => {
            const y = e.nativeEvent.contentOffset.y;
            if (y > 220 && !showBackTop) setShowBackTop(true);
            else if (y <= 220 && showBackTop) setShowBackTop(false);
          }}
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
  safe: { flex: 1, zIndex: 2 },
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
