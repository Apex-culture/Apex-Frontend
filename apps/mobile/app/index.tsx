import React from 'react';
import {
  Image,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { BRAND_INFO, colors, radii } from '@apex/shared';
import {
  ApexLotusMark,
  HeritageMobileCanvas,
  HeritagePillBadge,
  PrimaryButton,
  SERIF_FONT,
  SOFT_SHADOW,
  SecondaryButton,
  useResponsive,
} from '@/components/ui';
import { HERITAGE_ASSETS } from '@/constants/heritageAssets';

export default function OnboardingScreen() {
  const router = useRouter();
  const { height, isSmallPhone, maxContentWidth, screenPadding } = useResponsive();
  const heroHeight = Math.min(256, Math.max(176, Math.round(height * 0.28)));

  return (
    <HeritageMobileCanvas showTopClouds showBottomWaves>
      <SafeAreaView style={styles.safe}>
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={[
            styles.container,
            {
              maxWidth: maxContentWidth,
              paddingHorizontal: screenPadding + 4,
              paddingTop: isSmallPhone ? 24 : 42,
              paddingBottom: isSmallPhone ? 28 : 44,
            },
          ]}
          showsVerticalScrollIndicator={false}
        >
          {/* Top Brand Wordmark & Heritage Tag */}
          <View style={styles.brandBlock}>
            <View style={styles.logoRow}>
              <ApexLotusMark size={isSmallPhone ? 40 : 48} />
              <Text
                style={[
                  styles.wordmark,
                  isSmallPhone && { fontSize: 32, lineHeight: 36 },
                ]}
              >
                {BRAND_INFO.name.toUpperCase()}
              </Text>
            </View>
            <HeritagePillBadge label={BRAND_INFO.slogan} variant="gold" showStar />
          </View>

          {/* Framed Artisan Hero Photo */}
          <View style={[styles.heroFrame, SOFT_SHADOW]}>
            <Image
              source={HERITAGE_ASSETS.onboardingPottery}
              style={[styles.heroImage, { height: heroHeight }]}
              resizeMode="cover"
            />
          </View>

          {/* Editorial Title & Subtitle */}
          <View style={styles.copyBlock}>
            <Text
              style={[styles.headline, isSmallPhone && { fontSize: 22, lineHeight: 30 }]}
            >
              Khám phá làng nghề Việt Nam
            </Text>
            <Text style={styles.subtitle}>
              Kết nối quá khứ, lan tỏa giá trị truyền thống qua bản đồ Bắc – Trung – Nam
              và hành trình thực tế.
            </Text>
          </View>

          {/* Primary & Secondary CTAs */}
          <View style={styles.ctaBlock}>
            <PrimaryButton
              label="Khám phá ngay"
              iconRight="arrow-forward"
              onPress={() => router.replace('/(tabs)')}
              style={styles.fullBtn}
            />
            <SecondaryButton
              label="Đăng nhập / Đăng ký tài khoản"
              onPress={() => router.push('/(auth)/login')}
              style={styles.secondaryBtn}
            />
          </View>
        </ScrollView>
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
  container: {
    flexGrow: 1,
    width: '100%',
    alignSelf: 'center',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 16,
  },
  brandBlock: {
    alignItems: 'center',
    gap: 10,
  },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  wordmark: {
    fontSize: 36,
    lineHeight: 40,
    fontWeight: '700',
    fontFamily: SERIF_FONT,
    color: colors.brand.deepGreen,
    letterSpacing: 1.8,
  },
  heroFrame: {
    width: '100%',
    backgroundColor: colors.surface.white,
    borderRadius: radii.xl,
    padding: 5,
    borderWidth: 1,
    borderColor: colors.border.subtle,
  },
  heroImage: {
    width: '100%',
    borderRadius: radii.lg,
    backgroundColor: colors.surface.parchment,
  },
  copyBlock: {
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 6,
  },
  headline: {
    fontSize: 26,
    lineHeight: 34,
    fontWeight: '700',
    fontFamily: SERIF_FONT,
    color: colors.brand.deepGreen,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 21,
    color: colors.text.secondary,
    textAlign: 'center',
  },
  ctaBlock: {
    width: '100%',
    alignItems: 'center',
    gap: 12,
  },
  fullBtn: {
    width: '100%',
    minHeight: 50,
  },
  secondaryBtn: {
    width: '100%',
    minHeight: 48,
    borderColor: colors.brand.gold,
  },
});
