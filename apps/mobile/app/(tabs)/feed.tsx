import React, { useRef, useState } from 'react';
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
  BackToTopPill,
  HeritageMobileCanvas,
  SERIF_FONT,
  SocialSpeedDialFab,
} from '@/components/ui';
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
