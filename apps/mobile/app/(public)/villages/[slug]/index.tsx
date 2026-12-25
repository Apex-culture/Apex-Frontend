import React, { useEffect, useState } from 'react';
import {
  Image,
  Modal,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, radii } from '@apex/shared';
import { HeritageMobileCanvas, SERIF_FONT, SOFT_SHADOW } from '@/components/ui';
import { GoldPillButton, PrimaryButton, SecondaryButton } from '@/components/ui';
import { useMobileStore } from '@/services/MobileStoreContext';
import { PostService } from '@/services/api';
import { useToggleBookmarkMutation } from '@/hooks/queries/useApiQueries';
import * as Clipboard from 'expo-clipboard';
import * as ExpoLinking from 'expo-linking';
import { safeBack } from '@/utils/navigation';

export default function VillageDetailScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const router = useRouter();
  const {
    villages,
    publicArtisans,
    glossary,
    isAuthenticated,
    requireAuth,
    user,
    toggleSaveVillage,
  } = useMobileStore();

  const village = villages.find((v) => v.slug === slug) ?? villages[0];
  const [activeTab, setActiveTab] = useState<'overview' | 'history' | 'process'>(
    'overview'
  );
  const [glossaryEnabled, setGlossaryEnabled] = useState(true);
  const [selectedTermId, setSelectedTermId] = useState<string | null>(null);
  const [serverSaved, setServerSaved] = useState<boolean | null>(null);
  const [serverVillageId, setServerVillageId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [shareNotice, setShareNotice] = useState('');
  const [shareFallbackUrl, setShareFallbackUrl] = useState<string | null>(null);
  const toggleBookmark = useToggleBookmarkMutation();

  const villageTerms = glossary.filter((g) => g.village_id === village.id);
  const villageArtisans = publicArtisans.filter((a) => a.village_id === village.id);
  const isSaved = serverSaved ?? user.saved_village_ids.includes(village.id);
  const activeTerm = villageTerms.find((t) => t.id === selectedTermId) ?? villageTerms[0];

  useEffect(() => {
    if (!shareNotice) return;
    const timeout = setTimeout(() => setShareNotice(''), 2800);
    return () => clearTimeout(timeout);
  }, [shareNotice]);

  useEffect(() => {
    let active = true;
    void PostService.getCraftVillageBookmarkStatus(village.slug)
      .then((result) => {
        if (!active) return;
        setServerVillageId(result.id);
        setServerSaved(result.is_bookmarked);
      })
      .catch((error: unknown) => {
        if (!active) return;
        setShareNotice(
          error instanceof Error ? error.message : 'Không thể đồng bộ trạng thái đã lưu.'
        );
      });
    return () => {
      active = false;
    };
  }, [village.slug]);

  const handleSaveVillage = () => {
    if (!isAuthenticated) {
      requireAuth('Vui lòng đăng nhập để lưu làng nghề yêu thích.', () =>
        handleSaveVillage()
      );
      return;
    }
    if (saving) return;

    setSaving(true);
    const isApiId =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
        serverVillageId ?? village.id
      );
    if (!isApiId) {
      toggleSaveVillage(village.id);
      setSaving(false);
      return;
    }

    void toggleBookmark
      .mutateAsync({
        targetType: 'CRAFT_VILLAGE',
        targetId: serverVillageId ?? village.id,
        isBookmarked: isSaved,
      })
      .then((result) => {
        setServerSaved(result.is_bookmarked);
        setShareNotice(result.is_bookmarked ? 'Đã lưu vào mục Đã lưu' : 'Đã bỏ lưu');
      })
      .catch((error: unknown) => {
        setShareNotice(
          error instanceof Error
            ? error.message
            : 'Không thể lưu làng nghề. Vui lòng thử lại.'
        );
      })
      .finally(() => setSaving(false));
  };

  const handleShareVillage = async () => {
    const url =
      Platform.OS === 'web' && typeof window !== 'undefined'
        ? `${window.location.origin}/villages/${encodeURIComponent(village.slug)}`
        : ExpoLinking.createURL(`/villages/${encodeURIComponent(village.slug)}`);
    try {
      await Clipboard.setStringAsync(url);
      setShareNotice('Đã sao chép liên kết');
    } catch {
      setShareFallbackUrl(url);
    }
  };

  return (
    <HeritageMobileCanvas showTopClouds={false} showBottomWaves>
      <SafeAreaView style={styles.safe}>
        <ScrollView contentContainerStyle={styles.scroll}>
          {/* Hero Image */}
          <View style={styles.heroWrap}>
            <Image source={{ uri: village.hero_image }} style={styles.heroImg} />
            <View style={styles.heroTopBtns}>
              <Pressable onPress={() => safeBack(router)} style={styles.roundBtn}>
                <Ionicons name="arrow-back" size={20} color={colors.brand.deepGreen} />
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={isSaved ? 'Bỏ lưu làng nghề' : 'Lưu làng nghề'}
                disabled={saving}
                onPress={handleSaveVillage}
                style={styles.roundBtn}
              >
                <Ionicons
                  name={isSaved ? 'bookmark' : 'bookmark-outline'}
                  size={20}
                  color={isSaved ? colors.brand.jadeGreen : colors.brand.deepGreen}
                />
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Chia sẻ làng nghề"
                onPress={() => void handleShareVillage()}
                style={styles.roundBtn}
              >
                <Ionicons
                  name="share-social-outline"
                  size={20}
                  color={colors.brand.deepGreen}
                />
              </Pressable>
            </View>
          </View>

          <View style={styles.content}>
            <Text style={styles.title}>{village.name}</Text>
            <View style={styles.locBar}>
              <View style={styles.locRow}>
                <Ionicons name="location" size={15} color={colors.brand.jadeGreen} />
                <Text style={styles.locText}>
                  {village.district}, {village.province}
                </Text>
              </View>
              <GoldPillButton
                label="Chỉ đường"
                iconLeft="navigate"
                onPress={() => router.push('/(tabs)/map')}
              />
            </View>

            {/* Horizontal Arrow Craft Process Row (Nhào đất → Tạo hình → Nung gốm) */}
            {village.craft_steps.length > 0 && (
              <View style={styles.miniProcessBlock}>
                <Text style={styles.secHeading}>Quy trình chế tác</Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.arrowFlowRow}
                >
                  {village.craft_steps.map((st, idx) => (
                    <React.Fragment key={st.id}>
                      <Pressable
                        onPress={() => setActiveTab('process')}
                        style={styles.miniStepCard}
                      >
                        <Image
                          source={{ uri: st.media_url }}
                          style={styles.miniStepImg}
                        />
                        <Text style={styles.miniStepLabel}>{st.short_label}</Text>
                      </Pressable>
                      {idx < village.craft_steps.length - 1 && (
                        <Ionicons
                          name="chevron-forward"
                          size={18}
                          color={colors.brand.jadeGreen}
                        />
                      )}
                    </React.Fragment>
                  ))}
                </ScrollView>
              </View>
            )}

            {/* Sub-tabs */}
            <View style={styles.tabRow}>
              {(
                [
                  ['overview', 'Tổng quan'],
                  ['history', 'Lịch sử'],
                  ['process', 'Quy trình'],
                ] as const
              ).map(([key, label]) => (
                <Pressable
                  key={key}
                  onPress={() => setActiveTab(key)}
                  style={[styles.subTab, activeTab === key && styles.subTabActive]}
                >
                  <Text
                    style={[
                      styles.subTabText,
                      activeTab === key && styles.subTabTextActive,
                    ]}
                  >
                    {label}
                  </Text>
                </Pressable>
              ))}
            </View>

            {/* Glossary Toggle Bar */}
            {villageTerms.length > 0 && (
              <View style={styles.glossaryBar}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.glossaryBarTitle}>
                    Chế độ giải thích thuật ngữ nghề
                  </Text>
                  <Text style={styles.glossaryBarSub}>
                    Chạm từ khóa để xem giải nghĩa nhanh
                  </Text>
                </View>
                <Switch
                  value={glossaryEnabled}
                  onValueChange={setGlossaryEnabled}
                  trackColor={{
                    false: colors.border.subtle,
                    true: colors.brand.jadeGreen,
                  }}
                  thumbColor={colors.surface.white}
                />
              </View>
            )}

            {glossaryEnabled && villageTerms.length > 0 && (
              <View style={styles.tooltipBox}>
                <View style={styles.termChips}>
                  {villageTerms.map((t) => (
                    <Pressable
                      key={t.id}
                      onPress={() => setSelectedTermId(t.id)}
                      style={[
                        styles.termChip,
                        activeTerm?.id === t.id && styles.termChipActive,
                      ]}
                    >
                      <Text
                        style={[
                          styles.termChipText,
                          activeTerm?.id === t.id && {
                            color: colors.surface.white,
                          },
                        ]}
                      >
                        {t.term}
                      </Text>
                    </Pressable>
                  ))}
                </View>
                {activeTerm && (
                  <Text style={styles.tooltipDef}>
                    <Text style={{ fontWeight: '700' }}>{activeTerm.term}: </Text>
                    {activeTerm.definition}
                  </Text>
                )}
              </View>
            )}

            {activeTab === 'overview' && (
              <View style={styles.section}>
                <Text style={styles.bodyText}>{village.overview}</Text>
                <View style={styles.quoteBox}>
                  <Text style={styles.quoteText}>{village.cultural_meaning}</Text>
                </View>

                {villageArtisans.length > 0 && (
                  <View style={{ gap: 8 }}>
                    <Text style={styles.secHeading}>Chủ thể di sản tiêu biểu</Text>
                    {villageArtisans.map((art) => (
                      <Pressable
                        key={art.id}
                        onPress={() => router.push(`/artisans/${art.id}`)}
                        style={styles.artisanCard}
                      >
                        <Image
                          source={{ uri: art.avatar_url }}
                          style={styles.artisanThumb}
                        />
                        <View style={{ flex: 1 }}>
                          <Text style={styles.artisanName}>{art.attribution_name}</Text>
                          <Text style={styles.artisanMeta}>
                            {art.honorific_title} · {art.years_of_craft}+ năm kinh nghiệm
                          </Text>
                        </View>
                        <Ionicons
                          name="chevron-forward"
                          size={18}
                          color={colors.brand.jadeGreen}
                        />
                      </Pressable>
                    ))}
                  </View>
                )}
              </View>
            )}

            {activeTab === 'history' && (
              <View style={styles.section}>
                <Text style={styles.secHeading}>Hành trình làng nghề</Text>
                {village.history_timeline.map((m) => (
                  <View key={m.id} style={styles.timelineItem}>
                    <View style={styles.timelineDot} />
                    <View style={{ flex: 1 }}>
                      <Text style={styles.eraLabel}>
                        {m.era}: {m.title}
                      </Text>
                      <Text style={styles.bodyText}>{m.description}</Text>
                    </View>
                  </View>
                ))}
              </View>
            )}

            {activeTab === 'process' && (
              <View style={styles.section}>
                <Text style={styles.secHeading}>Chi tiết từng công đoạn</Text>
                {village.craft_steps.map((step) => (
                  <View key={step.id} style={styles.stepCard}>
                    <Image source={{ uri: step.media_url }} style={styles.stepImg} />
                    <View style={styles.stepBody}>
                      <Text style={styles.stepTitle}>{step.title}</Text>
                      <Text style={styles.bodyText}>{step.description}</Text>
                      <Text style={styles.attribution}>
                        Tư liệu: {step.attribution_name}
                      </Text>
                    </View>
                  </View>
                ))}
              </View>
            )}

            {/* Source Citations */}
            <View style={styles.citationBox}>
              <Text style={styles.citationHeading}>
                Nguồn tư liệu & Trích dẫn học thuật
              </Text>
              {village.sources.map((s) => (
                <Text key={s.id} style={styles.citationLine}>
                  • {s.title} — {s.publisher} ({s.year})
                </Text>
              ))}
            </View>

            <View style={{ gap: 10, marginTop: 4 }}>
              <SecondaryButton
                label="Đọc gói bài học văn hóa (3 phút)"
                onPress={() => router.push(`/learning/${village.slug}`)}
              />
              <PrimaryButton
                label="Thử tài Quiz nhận Huy hiệu Di sản"
                iconRight="trophy-outline"
                onPress={() => router.push(`/villages/${village.slug}/quiz`)}
              />
            </View>
          </View>
        </ScrollView>
        {shareNotice ? (
          <Text accessibilityLiveRegion="polite" style={styles.shareNotice}>
            {shareNotice}
          </Text>
        ) : null}
        <Modal
          transparent
          visible={shareFallbackUrl !== null}
          animationType="fade"
          onRequestClose={() => setShareFallbackUrl(null)}
        >
          <View style={styles.shareBackdrop}>
            <View style={styles.shareModal}>
              <Text style={styles.shareModalTitle}>Sao chép liên kết</Text>
              <TextInput
                accessibilityLabel="Liên kết làng nghề"
                editable={false}
                selectTextOnFocus
                value={shareFallbackUrl ?? ''}
                style={styles.shareUrl}
              />
              <SecondaryButton label="Đóng" onPress={() => setShareFallbackUrl(null)} />
            </View>
          </View>
        </Modal>
      </SafeAreaView>
    </HeritageMobileCanvas>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, zIndex: 2 },
  scroll: { paddingBottom: 72 },
  heroWrap: { height: 226, position: 'relative' },
  heroImg: { width: '100%', height: '100%' },
  heroTopBtns: {
    position: 'absolute',
    top: 14,
    left: 16,
    right: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  roundBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255, 253, 245, 0.94)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  shareNotice: {
    position: 'absolute',
    bottom: 18,
    alignSelf: 'center',
    backgroundColor: colors.brand.deepGreen,
    color: colors.surface.white,
    borderRadius: radii.pill,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 13,
  },
  shareBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(24, 63, 50, 0.55)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  shareModal: {
    width: '100%',
    maxWidth: 360,
    borderRadius: 20,
    padding: 20,
    gap: 12,
    backgroundColor: colors.surface.white,
  },
  shareModalTitle: {
    color: colors.brand.deepGreen,
    fontSize: 17,
    fontWeight: '700',
    textAlign: 'center',
  },
  shareUrl: {
    color: colors.text.primary,
    backgroundColor: colors.surface.cream,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    borderRadius: 12,
    padding: 12,
  },
  content: { padding: 18, gap: 14 },
  title: {
    fontSize: 25,
    fontWeight: '700',
    color: colors.brand.deepGreen,
    fontFamily: SERIF_FONT,
  },
  locBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  locRow: { flexDirection: 'row', alignItems: 'center', gap: 5, flex: 1 },
  locText: { fontSize: 13.5, color: colors.text.secondary, fontWeight: '500' },
  miniProcessBlock: { gap: 8 },
  arrowFlowRow: { alignItems: 'center', gap: 8 },
  miniStepCard: { alignItems: 'center', gap: 4, width: 92 },
  miniStepImg: {
    width: 90,
    height: 74,
    borderRadius: 16,
  },
  miniStepLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.brand.deepGreen,
  },
  tabRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: colors.border.subtle,
  },
  subTab: { flex: 1, paddingVertical: 10, alignItems: 'center' },
  subTabActive: {
    borderBottomWidth: 2.5,
    borderBottomColor: colors.brand.jadeGreen,
  },
  subTabText: { fontSize: 13.5, fontWeight: '600', color: colors.text.secondary },
  subTabTextActive: { color: colors.brand.jadeGreen },
  glossaryBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface.parchment,
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  glossaryBarTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.brand.deepGreen,
  },
  glossaryBarSub: { fontSize: 11.5, color: colors.text.secondary },
  tooltipBox: {
    backgroundColor: colors.surface.white,
    borderRadius: 18,
    padding: 14,
    gap: 8,
    ...SOFT_SHADOW,
  },
  termChips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  termChip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radii.pill,
    backgroundColor: colors.brand.goldSoft,
  },
  termChipActive: { backgroundColor: colors.brand.jadeGreen },
  termChipText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.brand.deepGreen,
  },
  tooltipDef: { fontSize: 13, color: colors.text.primary, lineHeight: 19 },
  section: { gap: 12 },
  secHeading: {
    fontSize: 16.5,
    fontWeight: '700',
    color: colors.brand.deepGreen,
    fontFamily: SERIF_FONT,
  },
  bodyText: { fontSize: 14, color: colors.text.primary, lineHeight: 21 },
  quoteBox: {
    backgroundColor: colors.surface.parchment,
    borderLeftWidth: 3.5,
    borderLeftColor: colors.brand.gold,
    borderRadius: radii.md,
    padding: 12,
  },
  quoteText: {
    fontSize: 13.5,
    fontStyle: 'italic',
    color: colors.brand.deepGreen,
    lineHeight: 20,
  },
  artisanCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.surface.white,
    borderRadius: 20,
    padding: 12,
    ...SOFT_SHADOW,
  },
  artisanThumb: { width: 52, height: 52, borderRadius: 26 },
  artisanName: {
    fontSize: 14.5,
    fontWeight: '700',
    color: colors.brand.deepGreen,
  },
  artisanMeta: { fontSize: 12, color: colors.text.secondary },
  timelineItem: { flexDirection: 'row', gap: 12, paddingLeft: 4 },
  timelineDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.brand.jadeGreen,
    borderWidth: 2,
    borderColor: colors.brand.gold,
    marginTop: 5,
  },
  eraLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.brand.deepGreen,
    marginBottom: 2,
  },
  stepCard: {
    backgroundColor: colors.surface.white,
    borderRadius: 20,
    overflow: 'hidden',
    ...SOFT_SHADOW,
  },
  stepImg: { width: '100%', height: 140 },
  stepBody: { padding: 12, gap: 6 },
  stepTitle: {
    fontSize: 14.5,
    fontWeight: '700',
    color: colors.brand.deepGreen,
  },
  attribution: {
    fontSize: 11.5,
    fontWeight: '600',
    color: colors.brand.brown,
  },
  citationBox: {
    backgroundColor: colors.surface.white,
    borderRadius: 18,
    padding: 14,
    gap: 4,
    ...SOFT_SHADOW,
  },
  citationHeading: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.brand.deepGreen,
    marginBottom: 2,
  },
  citationLine: { fontSize: 12, color: colors.text.secondary, lineHeight: 18 },
});
