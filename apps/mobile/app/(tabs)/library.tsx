import React, { useState } from 'react';
import {
  Image,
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
import { colors, radii, type LibraryMediaType } from '@apex/shared';
import {
  ApexIcon,
  HeritageMobileCanvas,
  HybridFilterBar,
  SERIF_FONT,
  SOFT_SHADOW,
  StateContainer,
  TactilePressable,
  useFloatingTabBarSpacing,
  useResponsive,
} from '@/components/ui';
import { useMobileStore } from '@/services/MobileStoreContext';
import { useAppTheme } from '@/theme/useAppTheme';

const TABS: Array<'Tất cả' | LibraryMediaType | 'Thuật ngữ'> = [
  'Tất cả',
  'Video',
  'Hình ảnh',
  'Tài liệu',
  'Thuật ngữ',
];

export default function LibraryScreen() {
  const router = useRouter();
  const {
    libraryMedia,
    glossary,
    user,
    toggleSaveMedia,
    uiState,
    setUiState,
  } = useMobileStore();
  const theme = useAppTheme();
  const [activeTab, setActiveTab] = useState<
    'Tất cả' | LibraryMediaType | 'Thuật ngữ'
  >('Tất cả');
  const { screenPadding, maxContentWidth } = useResponsive();
  const { contentPaddingBottom } = useFloatingTabBarSpacing();

  const filteredMedia = libraryMedia.filter(
    (item) => activeTab === 'Tất cả' || item.type === activeTab
  );

  return (
    <HeritageMobileCanvas showTopClouds showBottomWaves>
      <SafeAreaView style={styles.safe}>
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={[
            styles.scroll,
            {
              paddingHorizontal: screenPadding,
              paddingBottom: contentPaddingBottom,
              maxWidth: maxContentWidth,
              width: '100%',
              alignSelf: 'center',
            },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
        <Text style={[styles.title, { color: theme.textPrimary }]}>
          Thư viện & Kho Video
        </Text>
        <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
          Tư liệu văn hóa số chuẩn trích dẫn & video quy trình chế tác có phụ đề
        </Text>

        <HybridFilterBar
          dropdownTitle="Loại tư liệu"
          options={TABS.map((t) => ({ key: t, label: t }))}
          selectedKey={activeTab}
          onSelect={(key) =>
            setActiveTab(key as 'Tất cả' | LibraryMediaType | 'Thuật ngữ')
          }
        />

        <StateContainer uiState={uiState} onRetry={() => setUiState('loaded')}>
          {activeTab === 'Thuật ngữ' ? (
            <View style={{ gap: 10 }}>
              {glossary.map((g) => (
                <View
                  key={g.id}
                  style={[
                    styles.termCard,
                    {
                      backgroundColor: theme.surfaceCard,
                      borderColor: theme.border,
                    },
                  ]}
                >
                  <View style={styles.termHeader}>
                    <Text style={[styles.termTitle, { color: theme.textPrimary }]}>
                      {g.term}
                    </Text>
                    <Text style={styles.termCat}>{g.category}</Text>
                  </View>
                  <Text style={[styles.termDef, { color: theme.textPrimary }]}>
                    {g.definition}
                  </Text>
                  <Text style={[styles.termCtx, { color: theme.textSecondary }]}>
                    Ví dụ: {g.example_context}
                  </Text>
                </View>
              ))}
            </View>
          ) : (
            <View style={{ gap: 14 }}>
              {filteredMedia.map((item) => {
                const saved = user.saved_media_ids.includes(item.id);
                return (
                  <View key={item.id} style={styles.mediaCard}>
                    <View style={styles.thumbWrap}>
                      <Image
                        source={{ uri: item.thumbnail_url }}
                        style={styles.thumb}
                      />
                      {item.type === 'Video' && (
                        <View style={styles.playOverlay}>
                          <ApexIcon
                            name="playBadge"
                            size={44}
                            variant="filled"
                            color={colors.brand.gold}
                          />
                          {item.duration && (
                            <Text style={styles.durationPill}>
                              {item.duration} · Phụ đề VN
                            </Text>
                          )}
                        </View>
                      )}
                    </View>

                    <View style={styles.mediaBody}>
                      <View style={styles.metaRow}>
                        <Text style={styles.typeTag}>
                          {item.type} · {item.topic}
                        </Text>
                        <TactilePressable
                          onPress={() => toggleSaveMedia(item.id)}
                          hitSlop={8}
                          scaleTo={0.88}
                        >
                          <Ionicons
                            name={saved ? 'bookmark' : 'bookmark-outline'}
                            size={20}
                            color={colors.brand.jadeGreen}
                          />
                        </TactilePressable>
                      </View>
                      <Text style={styles.mediaTitle}>{item.title}</Text>
                      <Text style={styles.mediaDesc}>{item.summary}</Text>

                      <View style={styles.footerRow}>
                        {item.artisan_id ? (
                          <Pressable
                            onPress={() =>
                              router.push(`/artisans/${item.artisan_id}`)
                            }
                          >
                            <Text style={styles.artisanLink}>
                              Chủ thể: {item.attribution_name} ›
                            </Text>
                          </Pressable>
                        ) : (
                          <Text style={styles.sourceText}>
                            Ghi công: {item.attribution_name}
                          </Text>
                        )}
                      </View>
                      <Text style={styles.citation}>
                        Nguồn: {item.source_citation}
                      </Text>
                    </View>
                  </View>
                );
              })}
            </View>
          )}
        </StateContainer>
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
  scroll: {
    paddingHorizontal: 18,
    paddingTop: 14,
    paddingBottom: 112,
    gap: 14,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.brand.deepGreen,
    fontFamily: SERIF_FONT,
  },
  subtitle: { fontSize: 13, color: colors.text.secondary, marginTop: -8 },
  mediaCard: {
    backgroundColor: colors.surface.white,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    overflow: 'hidden',
  },
  thumbWrap: { height: 155, position: 'relative' },
  thumb: { width: '100%', height: '100%' },
  playOverlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(24, 63, 50, 0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  durationPill: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    backgroundColor: 'rgba(24, 63, 50, 0.85)',
    color: colors.surface.white,
    fontSize: 11,
    fontWeight: '600',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radii.pill,
  },
  mediaBody: { padding: 14, gap: 6 },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  typeTag: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.brand.brown,
    textTransform: 'uppercase',
  },
  mediaTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.brand.deepGreen,
    fontFamily: SERIF_FONT,
  },
  mediaDesc: { fontSize: 13, color: colors.text.primary, lineHeight: 19 },
  footerRow: { marginTop: 4 },
  artisanLink: {
    fontSize: 12.5,
    fontWeight: '700',
    color: colors.brand.jadeGreen,
  },
  sourceText: { fontSize: 12, fontWeight: '600', color: colors.brand.deepGreen },
  citation: { fontSize: 11, color: colors.text.secondary, fontStyle: 'italic' },
  termCard: {
    backgroundColor: colors.surface.white,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.brand.gold,
    padding: 14,
    gap: 6,
  },
  termHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  termTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.brand.deepGreen,
    fontFamily: SERIF_FONT,
  },
  termCat: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.brand.deepGreen,
    backgroundColor: colors.brand.goldSoft,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: radii.pill,
  },
  termDef: { fontSize: 13.5, color: colors.text.primary, lineHeight: 20 },
  termCtx: { fontSize: 12, color: colors.text.secondary, fontStyle: 'italic' },
});
