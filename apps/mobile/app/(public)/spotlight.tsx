import React from 'react';
import {
  Image,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { BRAND_INFO, colors, radii } from '@apex/shared';
import {
  ApexHeader,
  PrimaryButton,
  SERIF_FONT,
  SOFT_SHADOW,
  useResponsive,
} from '@/components/ui';
import { safeBack } from '@/utils/navigation';

export default function SpotlightScreen() {
  const router = useRouter();
  const { screenPadding, maxContentWidth } = useResponsive();

  return (
    <SafeAreaView style={styles.safe}>
      <View
        style={[
          styles.container,
          {
            paddingHorizontal: screenPadding,
            maxWidth: maxContentWidth,
            width: '100%',
            alignSelf: 'center',
          },
        ]}
      >
        <ApexHeader
          title="Khám phá thêm"
          onBack={() => safeBack(router)}
        />

        <View style={[styles.poster, SOFT_SHADOW]}>
          <Image
            source={{
              uri: 'https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?auto=format&fit=crop&w=1000&q=80',
            }}
            style={styles.posterImg}
          />
          <View style={styles.overlay}>
            <Text style={styles.slogan}>{BRAND_INFO.slogan}</Text>
            <Text style={styles.headline}>Làng nghề Việt Nam</Text>
            <Text style={styles.tagline}>{BRAND_INFO.tagline}</Text>
            <PrimaryButton
              label="Khám phá ngay"
              iconRight="arrow-forward"
              onPress={() => router.replace('/(tabs)/map')}
              style={{ width: '100%', marginTop: 14 }}
            />
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surface.cream },
  container: {
    flex: 1,
    paddingVertical: 10,
    gap: 14,
  },
  poster: {
    flex: 1,
    borderRadius: radii.xl,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: colors.brand.gold,
  },
  posterImg: { width: '100%', height: '100%', position: 'absolute' },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(24, 63, 50, 0.56)',
    justifyContent: 'flex-end',
    alignItems: 'center',
    padding: 24,
    gap: 8,
  },
  slogan: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.brand.gold,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  headline: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.surface.white,
    fontFamily: SERIF_FONT,
    textAlign: 'center',
  },
  tagline: {
    fontSize: 14,
    color: colors.surface.cream,
    textAlign: 'center',
    lineHeight: 20,
  },
});
