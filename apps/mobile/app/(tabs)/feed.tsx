import React, { useRef, useState } from 'react';
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '@apex/shared';
import {
  BackToTopPill,
  HeritageMobileCanvas,
  SERIF_FONT,
  SocialSpeedDialFab,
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
      () => router.push('/posts/create')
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
          <View style={styles.titleBlock}>
            <Text style={styles.pageTitle}>Bảng tin cộng đồng</Text>
            <Text style={styles.pageSub}>
              Câu chuyện trải nghiệm & chia sẻ từ nghệ nhân khắp 3 miền
            </Text>
          </View>

          <SocialFeedSection />
        </ScrollView>

        <BackToTopPill
          visible={showBackTop}
          onPress={() => scrollRef.current?.scrollTo({ y: 0, animated: true })}
          style={{ bottom: fabBottom }}
        />

        <SocialSpeedDialFab
          bottomOffset={fabBottom}
          actions={[
            {
              key: 'create-post',
              label: 'Đăng bài chia sẻ',
              icon: 'create-outline',
              highlight: true,
              onPress: handleCreatePost,
            },
            {
              key: 'open-map',
              label: 'Bản đồ làng nghề',
              icon: 'map-outline',
              onPress: () => router.push('/(tabs)/map'),
            },
            {
              key: 'spotlight',
              label: 'Khám phá di sản',
              icon: 'sparkles-outline',
              onPress: () => router.push('/spotlight'),
            },
          ]}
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
    paddingBottom: 152,
    gap: 12,
  },
  titleBlock: { gap: 3, marginBottom: 2 },
  pageTitle: {
    fontSize: 25,
    fontWeight: '700',
    color: colors.brand.deepGreen,
    fontFamily: SERIF_FONT,
  },
  pageSub: {
    fontSize: 14,
    color: colors.text.secondary,
  },
});
