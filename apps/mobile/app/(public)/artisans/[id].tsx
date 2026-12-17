import React, { useCallback, useEffect, useState } from 'react';
import {
  Image,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import {
  BRAND_INFO,
  colors,
  radii,
  type Artisan,
  type UiDemoState,
} from '@apex/shared';
import {
  HeritageMobileCanvas,
  SERIF_FONT,
  SOFT_SHADOW,
} from '@/components/ui/HeritageDecorations';
import { GoldTagBadge, StateContainer } from '@/components/ui/Primitives';
import { getArtisanByIdApi } from '@/services/apiClient';
import { useMobileStore } from '@/services/MobileStoreContext';

export default function ArtisanProfileScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { publicArtisans } = useMobileStore();

  const cachedArtisan =
    publicArtisans.find((a) => a.id === id) ?? publicArtisans[0];
  const [artisan, setArtisan] = useState<Artisan | undefined>(cachedArtisan);
  const [artisanState, setArtisanState] = useState<UiDemoState>(
    cachedArtisan ? 'loaded' : 'loading'
  );
  const [artisanError, setArtisanError] = useState<string | null>(null);

  const loadArtisan = useCallback(async () => {
    if (!id) return;
    if (!cachedArtisan) setArtisanState('loading');
    setArtisanError(null);
    const res = await getArtisanByIdApi(String(id));
    if (res.ok && res.data) {
      setArtisan(res.data);
      setArtisanState('loaded');
      return;
    }
    if (cachedArtisan) {
      setArtisan(cachedArtisan);
      setArtisanState('loaded');
    } else {
      setArtisanError(res.errorMessage || 'Không thể tải hồ sơ nghệ nhân.');
      setArtisanState('error');
    }
  }, [id, cachedArtisan]);

  useEffect(() => {
    void loadArtisan();
  }, [loadArtisan]);

  if (!artisan || artisanState !== 'loaded') {
    return (
      <HeritageMobileCanvas showTopClouds={false} showBottomWaves>
        <SafeAreaView style={styles.safe}>
          <View style={{ padding: 18 }}>
            <StateContainer
              uiState={artisanState}
              errorMessage={artisanError}
              emptyTitle="Không tìm thấy nghệ nhân"
              emptySubtitle="Hồ sơ nghệ nhân chưa được công bố."
              onRetry={() => void loadArtisan()}
            >
              <View />
            </StateContainer>
          </View>
        </SafeAreaView>
      </HeritageMobileCanvas>
    );
  }

  return (
    <HeritageMobileCanvas showTopClouds={false} showBottomWaves>
      <SafeAreaView style={styles.safe}>
        <ScrollView contentContainerStyle={styles.scroll}>
          <View style={styles.heroWrap}>
            <Image
              source={{ uri: artisan.avatar_url }}
              style={styles.heroImg}
            />
            <Pressable onPress={() => router.back()} style={styles.backBtn}>
              <Ionicons
                name="arrow-back"
                size={20}
                color={colors.brand.deepGreen}
              />
            </Pressable>
          </View>

          <View style={styles.content}>
            <Text style={styles.name}>{artisan.attribution_name}</Text>

            <View style={styles.badgesRow}>
              <GoldTagBadge label={artisan.honorific_title} icon="medal" />
              <View style={styles.verifiedPill}>
                <Ionicons
                  name="shield-checkmark"
                  size={13}
                  color={colors.surface.white}
                />
                <Text style={styles.verifiedText}>
                  Chủ thể di sản đã xác thực
                </Text>
              </View>
            </View>

            <Text style={styles.bio}>{artisan.bio}</Text>

            {/* 40+ Years Stat Card */}
            <View style={styles.expCard}>
              <Ionicons name="trophy" size={26} color={colors.brand.gold} />
              <View>
                <Text style={styles.expVal}>
                  {artisan.years_of_craft}+ năm
                </Text>
                <Text style={styles.expSub}>
                  Kinh nghiệm gìn giữ {artisan.village_name}
                </Text>
              </View>
            </View>

            {/* Quote Box */}
            <View style={styles.quoteBox}>
              <Text style={styles.quoteText}>“{artisan.quote}”</Text>
              <Text style={styles.quoteAuthor}>
                — {artisan.attribution_name}
              </Text>
            </View>

            {/* Subtitled Interview Video Preview */}
            <View style={styles.videoCard}>
              <Text style={styles.secHeading}>{artisan.story_title}</Text>
              <View style={styles.videoBox}>
                <Ionicons
                  name="play-circle"
                  size={48}
                  color={colors.brand.gold}
                />
                <Text style={styles.videoDur}>{artisan.video_duration}</Text>
              </View>
              <Text style={styles.subtitlePreview}>
                {artisan.video_subtitle_preview}
              </Text>
            </View>

            {/* Workshop Location & Cultural Etiquette */}
            <View style={styles.etiquetteCard}>
              <Text style={styles.secHeading}>
                Địa chỉ xưởng & Lưu ý ứng xử văn hóa
              </Text>
              <View style={styles.addrRow}>
                <Ionicons
                  name="location"
                  size={16}
                  color={colors.brand.jadeGreen}
                />
                <Text style={styles.addrText}>{artisan.workshop_address}</Text>
              </View>
              <View style={{ gap: 6, marginTop: 6 }}>
                {artisan.etiquette_notes.map((note, i) => (
                  <View key={i} style={styles.noteRow}>
                    <Ionicons
                      name="leaf"
                      size={14}
                      color={colors.brand.jadeGreen}
                    />
                    <Text style={styles.noteText}>{note}</Text>
                  </View>
                ))}
              </View>
            </View>

            <Text style={styles.consentFooter}>
              Tư liệu được ghi nhận và xuất bản phi thương mại với sự đồng thuận
              của {artisan.attribution_name} · {BRAND_INFO.name} —{' '}
              {BRAND_INFO.slogan}.
            </Text>
          </View>
        </ScrollView>
      </SafeAreaView>
    </HeritageMobileCanvas>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, zIndex: 2 },
  scroll: { paddingBottom: 72 },
  heroWrap: { height: 240, position: 'relative' },
  heroImg: { width: '100%', height: '100%' },
  backBtn: {
    position: 'absolute',
    top: 14,
    left: 16,
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255, 253, 245, 0.94)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: { padding: 18, gap: 14 },
  name: {
    fontSize: 25,
    fontWeight: '700',
    color: colors.brand.deepGreen,
    fontFamily: SERIF_FONT,
  },
  badgesRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  verifiedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.brand.jadeGreen,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radii.pill,
  },
  verifiedText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: colors.surface.white,
  },
  bio: { fontSize: 14, color: colors.text.primary, lineHeight: 21 },
  expCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.brand.goldSoft,
    borderRadius: 20,
    padding: 14,
  },
  expVal: { fontSize: 18, fontWeight: '700', color: colors.brand.deepGreen },
  expSub: { fontSize: 12.5, color: colors.text.secondary },
  quoteBox: {
    backgroundColor: colors.surface.parchment,
    borderRadius: 20,
    padding: 16,
    gap: 6,
  },
  quoteText: {
    fontSize: 15,
    fontStyle: 'italic',
    color: colors.brand.deepGreen,
    fontFamily: SERIF_FONT,
    lineHeight: 22,
  },
  quoteAuthor: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.brand.brown,
    textAlign: 'right',
  },
  videoCard: {
    backgroundColor: colors.surface.white,
    borderRadius: 20,
    padding: 14,
    gap: 10,
    ...SOFT_SHADOW,
  },
  secHeading: {
    fontSize: 16.5,
    fontWeight: '700',
    color: colors.brand.deepGreen,
    fontFamily: SERIF_FONT,
  },
  videoBox: {
    height: 150,
    borderRadius: radii.md,
    backgroundColor: colors.brand.deepGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  videoDur: {
    position: 'absolute',
    bottom: 8,
    right: 10,
    color: colors.surface.white,
    fontSize: 12,
    fontWeight: '700',
  },
  subtitlePreview: {
    fontSize: 12.5,
    color: colors.text.primary,
    backgroundColor: colors.surface.cream,
    padding: 10,
    borderRadius: radii.sm,
  },
  etiquetteCard: {
    backgroundColor: colors.surface.white,
    borderRadius: 20,
    padding: 14,
    gap: 8,
    ...SOFT_SHADOW,
  },
  addrRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 6 },
  addrText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    color: colors.brand.deepGreen,
  },
  noteRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  noteText: { flex: 1, fontSize: 13, color: colors.text.primary, lineHeight: 19 },
  consentFooter: {
    fontSize: 11.5,
    color: colors.text.secondary,
    textAlign: 'center',
    lineHeight: 17,
    marginTop: 4,
  },
});
