import React, { useCallback, useEffect, useMemo, useState } from 'react';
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
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as ExpoLinking from 'expo-linking';
import { colors, radii, type UiDemoState } from '@apex/shared';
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
import {
  VillageService,
  type PublicLibraryMediaDto,
} from '@/services/api/village.service';
import { useAppTheme } from '@/theme/useAppTheme';

const TABS = ['Tất cả', 'Video', 'Hình ảnh', 'Thuật ngữ'] as const;
type LibraryTab = (typeof TABS)[number];

export default function LibraryScreen() {
  const router = useRouter();
  const { glossary, user, toggleSaveMedia } = useMobileStore();
  const theme = useAppTheme();
  const { screenPadding, maxContentWidth } = useResponsive();
  const { contentPaddingBottom } = useFloatingTabBarSpacing();
  const insets = useSafeAreaInsets();

  const [activeTab, setActiveTab] = useState<LibraryTab>('Tất cả');
  const [items, setItems] = useState<PublicLibraryMediaDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadMedia = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await VillageService.getLibraryMedia();
      setItems(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Không thể tải dữ liệu thư viện từ máy chủ.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadMedia();
  }, [loadMedia]);

  const filteredMedia = useMemo(() => {
    if (activeTab === 'Video') {
      return items.filter((m) => m.mediaType === 'VIDEO');
    }
    if (activeTab === 'Hình ảnh') {
      return items.filter((m) => m.mediaType === 'IMAGE');
    }
    return items;
  }, [activeTab, items]);

  const uiState: UiDemoState =
    activeTab === 'Thuật ngữ'
      ? 'loaded'
      : loading
        ? 'loading'
        : error
          ? 'error'
          : filteredMedia.length === 0
            ? 'empty'
            : 'loaded';

  return (
    <HeritageMobileCanvas showTopClouds showBottomWaves>
      <SafeAreaView style={styles.safe}>
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={[
            styles.scroll,
            {
              paddingTop: Math.max(insets.top, 12) + 8,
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
            Thư viện &amp; Kho Video
          </Text>
          <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
            {items.length > 0
              ? `${items.filter((m) => m.mediaType === 'VIDEO').length} video & ${items.filter((m) => m.mediaType === 'IMAGE').length} ảnh tư liệu thực tế từ Cloudinary`
              : 'Tư liệu văn hóa số & video làng nghề Việt Nam'}
          </Text>

        <HybridFilterBar
          dropdownTitle="Loại tư liệu"
          options={TABS.map((t) => ({ key: t, label: t }))}
          selectedKey={activeTab}
          onSelect={(key) =>
            setActiveTab(key as 'Tất cả' | LibraryMediaType | 'Thuật ngữ')
          }
        />

          <StateContainer
            uiState={uiState}
            onRetry={() => void loadMedia()}
            emptyTitle="Chưa có tư liệu"
            emptySubtitle="Thư viện chưa có hình ảnh hoặc video nào trong mục này."
          >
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
                      <Text
                        style={[styles.termTitle, { color: theme.textPrimary }]}
                      >
                        {g.term}
                      </Text>
                      <Text style={styles.termCat}>{g.category}</Text>
                    </View>
                    <Text style={[styles.termDef, { color: theme.textPrimary }]}>
                      {g.definition}
                    </Text>
                    <Text
                      style={[styles.termCtx, { color: theme.textSecondary }]}
                    >
                      Ví dụ: {g.example_context}
                    </Text>
                  </View>
                ))}
              </View>
            ) : (
              <View style={{ gap: 14 }}>
                {filteredMedia.map((item) => {
                  const saved = user.saved_media_ids.includes(item.id);
                  const isVideo = item.mediaType === 'VIDEO';
                  return (
                    <View key={item.id} style={styles.mediaCard}>
                      <Pressable
                        onPress={() => void ExpoLinking.openURL(item.url)}
                        style={styles.thumbWrap}
                      >
                        <Image
                          source={{ uri: item.thumbnailUrl || item.url }}
                          style={styles.thumb}
                          resizeMode="cover"
                        />
                        {isVideo && (
                          <View style={styles.playOverlay}>
                            <ApexIcon
                              name="playBadge"
                              size={44}
                              variant="filled"
                              color={colors.brand.gold}
                            />
                            {item.duration && (
                              <Text style={styles.durationPill}>
                                {item.duration}
                              </Text>
                            )}
                          </View>
                        )}
                      </Pressable>

                      <View style={styles.mediaBody}>
                        <View style={styles.metaRow}>
                          <Text style={styles.typeTag}>
                            {isVideo ? 'VIDEO' : 'HÌNH ẢNH'} ·{' '}
                            {item.category.toUpperCase()}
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

                        <Pressable
                          onPress={() => void ExpoLinking.openURL(item.url)}
                        >
                          <Text style={styles.mediaTitle}>
                            {item.title || item.caption || item.villageName}
                          </Text>
                        </Pressable>

                        {item.caption && item.caption !== item.title ? (
                          <Text style={styles.mediaDesc}>{item.caption}</Text>
                        ) : null}

                        <View style={styles.footerRow}>
                          <Pressable
                            onPress={() =>
                              router.push(`/villages/${item.villageSlug}`)
                            }
                          >
                            <Text style={styles.villageLink}>
                              {item.villageName} ›
                            </Text>
                          </Pressable>
                          {item.licenseCredit ? (
                            <Text style={styles.sourceText} numberOfLines={1}>
                              Nguồn: {item.licenseCredit}
                            </Text>
                          ) : null}
                        </View>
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
    fontSize: 24,
    fontWeight: '700',
    fontFamily: SERIF_FONT,
  },
  subtitle: { fontSize: 13.5, marginTop: -8 },
  mediaCard: {
    backgroundColor: colors.surface.white,
    borderRadius: radii.xl,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    overflow: 'hidden',
    ...SOFT_SHADOW,
  },
  thumbWrap: {
    width: '100%',
    height: 190,
    backgroundColor: '#143025',
    position: 'relative',
  },
  thumb: { width: '100%', height: '100%' },
  playOverlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.22)',
  },
  durationPill: {
    position: 'absolute',
    bottom: 10,
    right: 10,
    backgroundColor: 'rgba(20,48,37,0.88)',
    color: '#FFFDF5',
    fontSize: 11.5,
    fontWeight: '700',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radii.pill,
  },
  mediaBody: { padding: 14, gap: 6 },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  typeTag: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.brand.brown,
    letterSpacing: 0.4,
  },
  mediaTitle: {
    fontSize: 16,
    fontWeight: '700',
    fontFamily: SERIF_FONT,
    color: colors.brand.deepGreen,
    lineHeight: 22,
  },
  mediaDesc: {
    fontSize: 13,
    color: colors.text.secondary,
    lineHeight: 19,
  },
  footerRow: {
    marginTop: 4,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: colors.border.subtle,
    gap: 2,
  },
  villageLink: {
    fontSize: 12.5,
    fontWeight: '700',
    color: colors.brand.jadeGreen,
  },
  sourceText: {
    fontSize: 11.5,
    fontStyle: 'italic',
    color: colors.text.secondary,
  },
  termCard: {
    borderRadius: radii.lg,
    borderWidth: 1,
    padding: 14,
    gap: 6,
  },
  termHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  termTitle: { fontSize: 15, fontWeight: '700' },
  termCat: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.brand.jadeGreen,
    backgroundColor: colors.surface.jadeTint,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: radii.pill,
  },
  termDef: { fontSize: 13.5, lineHeight: 19 },
  termCtx: { fontSize: 12.5, fontStyle: 'italic', lineHeight: 18 },
});
