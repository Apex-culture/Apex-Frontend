import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Image,
  Platform,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { BRAND_INFO, colors } from '@apex/shared';
import { ApexBrandHeader } from '@/components/ui/ApexLogo';
import {
  HeritageMobileCanvas,
  SERIF_FONT,
} from '@/components/ui/HeritageDecorations';
import { PrimaryButton, TactilePressable } from '@/components/ui/Primitives';
import { useResponsive } from '@/components/ui/useResponsive';
import { HERITAGE_ASSETS } from '@/constants/heritageAssets';

const ONBOARDING_POTTERY = HERITAGE_ASSETS.onboardingPottery;
const GATE_IMG = HERITAGE_ASSETS.vietnamMap;
const LANDSCAPE_IMG = HERITAGE_ASSETS.bottomWave;

const SLIDES = [
  {
    title: 'Khám phá\nlàng nghề Việt Nam',
    subtitle: 'Hành trình kết nối với\ndi sản văn hóa truyền thống',
    source: ONBOARDING_POTTERY,
  },
  {
    title: 'Tôn vinh nghệ nhân\ngiữ lửa di sản',
    subtitle: 'Lắng nghe câu chuyện đời nghề &\nkỹ thuật thủ công qua nhiều thế hệ',
    source: GATE_IMG,
  },
  {
    title: 'Học tập tương tác\n& Huy hiệu Di sản',
    subtitle: 'Trải nghiệm bản đồ, từ điển thuật ngữ\nvà thử thách Quiz đầy hứng khởi',
    source: LANDSCAPE_IMG,
  },
];

export default function OnboardingScreen() {
  const router = useRouter();
  const [index, setIndex] = useState(0);
  const current = SLIDES[index];
  const { height, isSmallPhone, maxContentWidth } = useResponsive();
  const heroHeight = Math.min(340, Math.max(190, Math.round(height * 0.34)));
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const slideAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    fadeAnim.setValue(0);
    slideAnim.setValue(10);
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 320,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 320,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  }, [index, fadeAnim, slideAnim]);

  const handleNext = () => {
    if (index < SLIDES.length - 1) {
      setIndex((i) => i + 1);
    } else {
      router.replace('/role-select');
    }
  };

  return (
    <HeritageMobileCanvas showTopClouds showBottomWaves>
      <SafeAreaView style={styles.safe}>
        <View
          style={[
            styles.container,
            {
              maxWidth: maxContentWidth,
              width: '100%',
              alignSelf: 'center',
              paddingTop: isSmallPhone ? 16 : 28,
              paddingBottom: isSmallPhone ? 20 : 34,
            },
          ]}
        >
          <View style={styles.topBlock}>
            <ApexBrandHeader />
            <Text style={styles.sloganText}>{BRAND_INFO.slogan}</Text>
          </View>

          <Animated.View
            style={[
              styles.copyBlock,
              { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
            ]}
          >
            <Text
              style={[
                styles.headline,
                isSmallPhone && { fontSize: 23, lineHeight: 30 },
              ]}
            >
              {current.title}
            </Text>
            <Text style={styles.subtitle}>{current.subtitle}</Text>
          </Animated.View>

          {/* Full-bleed seamless watercolor artwork (NO boxy border!) */}
          <Animated.View
            style={[
              styles.heroBleed,
              { height: heroHeight, opacity: fadeAnim },
            ]}
          >
            <Image source={current.source} style={styles.heroImg} />
            {Platform.OS === 'web' && (
              <>
                <View
                  pointerEvents="none"
                  style={[
                    styles.fadeTop,
                    {
                      backgroundImage:
                        'linear-gradient(to bottom, #FAF6E9 0%, rgba(250,246,233,0) 100%)',
                    } as any,
                  ]}
                />
                <View
                  pointerEvents="none"
                  style={[
                    styles.fadeBottom,
                    {
                      backgroundImage:
                        'linear-gradient(to top, #FAF6E9 0%, rgba(250,246,233,0) 100%)',
                    } as any,
                  ]}
                />
              </>
            )}
          </Animated.View>

          <View style={styles.bottomArea}>
            <View style={styles.dotsRow}>
              {SLIDES.map((_, i) => (
                <Pressable
                  key={i}
                  onPress={() => setIndex(i)}
                  hitSlop={8}
                  style={[
                    styles.dot,
                    i === index ? styles.dotActive : styles.dotInactive,
                  ]}
                />
              ))}
            </View>

            <PrimaryButton
              label={index === SLIDES.length - 1 ? 'Khám phá ngay' : 'Bắt đầu'}
              iconRight="arrow-forward"
              onPress={handleNext}
              style={{ width: '82%' }}
            />

            <TactilePressable
              onPress={() => router.replace('/(tabs)')}
              scaleTo={0.94}
              style={styles.skipBtn}
            >
              <Text style={styles.skipText}>Bỏ qua</Text>
            </TactilePressable>

            <Pressable
              onPress={() => router.push('/backend-check')}
              style={styles.skipBtn}
            >
              <Text style={styles.backendCheckText}>
                Kiểm tra kết nối Backend
              </Text>
            </Pressable>
          </View>
        </View>
      </SafeAreaView>
    </HeritageMobileCanvas>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, zIndex: 2 },
  container: {
    flex: 1,
    paddingTop: 28,
    paddingBottom: 34,
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  topBlock: { alignItems: 'center', gap: 4, paddingHorizontal: 24 },
  sloganText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: colors.brand.brown,
    letterSpacing: 0.4,
    marginTop: 2,
  },
  copyBlock: { alignItems: 'center', gap: 6, paddingHorizontal: 24 },
  headline: {
    fontSize: 27,
    fontWeight: '700',
    color: colors.brand.deepGreen,
    textAlign: 'center',
    fontFamily: SERIF_FONT,
    lineHeight: 35,
  },
  subtitle: {
    fontSize: 13.5,
    color: colors.text.secondary,
    textAlign: 'center',
    lineHeight: 20,
  },
  heroBleed: {
    width: '100%',
    height: 290,
    position: 'relative',
    overflow: 'hidden',
  },
  heroImg: { width: '100%', height: '100%', resizeMode: 'cover' },
  fadeTop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 44,
  },
  fadeBottom: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 48,
  },
  bottomArea: {
    width: '100%',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 20,
  },
  dotsRow: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  dot: { height: 7, borderRadius: 4 },
  dotActive: { width: 20, backgroundColor: colors.brand.jadeGreen },
  dotInactive: { width: 7, backgroundColor: colors.brand.gold },
  skipBtn: { paddingVertical: 4 },
  skipText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.brand.deepGreen,
  },
  backendCheckText: {
    fontSize: 12.5,
    fontWeight: '500',
    color: colors.brand.jadeGreen,
    textDecorationLine: 'underline',
  },
});
