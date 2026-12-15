import React from 'react';
import {
  Image,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { BRAND_INFO, colors, radii } from '@apex/shared';
import { PrimaryButton } from '@/components/ui/Primitives';

export default function SpotlightScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <View style={styles.topBar}>
          <Pressable onPress={() => router.back()}>
            <Ionicons name="chevron-back" size={24} color={colors.brand.deepGreen} />
          </Pressable>
          <Text style={styles.topTitle}>Khám phá thêm</Text>
          <View style={{ width: 24 }} />
        </View>

        <View style={styles.poster}>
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
    maxWidth: 430,
    width: '100%',
    alignSelf: 'center',
    padding: 18,
    gap: 14,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  topTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.brand.deepGreen,
    fontFamily: 'Georgia',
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
    fontFamily: 'Georgia',
    textAlign: 'center',
  },
  tagline: {
    fontSize: 14,
    color: colors.surface.cream,
    textAlign: 'center',
    lineHeight: 20,
  },
});
