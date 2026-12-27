import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Image,
  Platform,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import {
  colors,
  matchesVietnameseQuery,
  radii,
  type CraftCategory,
  type Region,
} from '@apex/shared';
import {
  ApexIcon,
  HeritageMobileCanvas,
  HybridFilterBar,
  PrimaryButton,
  SERIF_FONT,
  SOFT_SHADOW,
  SearchAutocompleteBar,
  StateContainer,
  TactilePressable,
  useFloatingTabBarSpacing,
  useResponsive,
} from '@/components/ui';
import {
  HERITAGE_ASSETS,
  PROVINCE_MAP_ASSETS,
  REGION_MAP_ASSETS,
} from '@/constants/heritageAssets';
import { useMobileStore } from '@/services/MobileStoreContext';

const REGIONS: Array<'Tất cả' | Region> = [
  'Tất cả',
  'Miền Bắc',
  'Miền Trung',
  'Miền Nam',
];

const CRAFT_CATEGORIES: Array<'Tất cả' | CraftCategory> = [
  'Tất cả',
  'Gốm',
  'Mộc',
  'Dệt',
  'Tranh',
  'Đá',
];

type MapCoord = { x: number; y: number };

const REGION_PIN_POSITIONS: Record<string, MapCoord> = {
  'v-bat-trang': { x: 60, y: 45 },
  'v-dong-ho': { x: 67, y: 41 },
  'v-cam-ne': { x: 52, y: 47 },
  'v-non-nuoc': { x: 58, y: 48 },
  'v-thanh-ha': { x: 58, y: 53 },
  'v-kim-bong': { x: 62, y: 56 },
};

const PROVINCE_PIN_POSITIONS: Record<string, MapCoord> = {
  'v-bat-trang': { x: 78, y: 50 },
  'v-dong-ho': { x: 52, y: 57 },
  'v-cam-ne': { x: 54, y: 63 },
  'v-non-nuoc': { x: 71, y: 65 },
  'v-thanh-ha': { x: 56, y: 40 },
  'v-kim-bong': { x: 59, y: 44 },
};

export default function HeritageMapScreen() {
  const router = useRouter();
  const {
    villages,
    user,
    toggleSaveVillage,
    uiState,
    setUiState,
    searchQuery,
    searchResults,
    suggestions,
    isSearching,
    setSearchQuery,
    executeSearch,
    clearSearch,
    selectedRegion: region,
    selectedCraftCategory: craftCategory,
    setSelectedRegion: setRegion,
    setSelectedCraftCategory: setCraftCategory,
    clearAllFilters,
  } = useMobileStore();
  const [selectedProvince, setSelectedProvince] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string>(villages[0]?.id ?? '');
  const { screenPadding, maxContentWidth } = useResponsive();
  const { contentPaddingBottom } = useFloatingTabBarSpacing();
  const mapZoomAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    mapZoomAnim.setValue(0.95);
    Animated.spring(mapZoomAnim, {
      toValue: 1,
      friction: 7,
      tension: 65,
      useNativeDriver: true,
    }).start();
  }, [region, selectedProvince, mapZoomAnim]);

  const regionVillages = useMemo(
    () =>
      villages.filter((v) => {
        const matchRegion = region === 'Tất cả' || v.region === region;
        const matchCraft =
          craftCategory === 'Tất cả' || v.category === craftCategory;
        return matchRegion && matchCraft;
      }),
    [villages, region, craftCategory]
  );

  const getProvincesForRegion = (targetRegion: string) => {
    if (targetRegion === 'Tất cả') return [];
    const unique = Array.from(
      new Set(
        villages
          .filter((v) => v.region === targetRegion)
          .map((v) => v.province)
      )
    );
    return unique.filter((p) => Boolean(PROVINCE_MAP_ASSETS[p]));
  };

  const hasActiveFilters =
    region !== 'Tất cả' ||
    craftCategory !== 'Tất cả' ||
    selectedProvince !== null ||
    searchQuery.trim().length > 0;

  const visibleVillages = useMemo(() => {
    const base = selectedProvince
      ? regionVillages.filter((v) => v.province === selectedProvince)
      : regionVillages;
    if (searchResults && searchQuery.trim().length > 0) {
      const matchedVillageIds = new Set(searchResults.villages.map((sv) => sv.id));
      const matchedSlugs = new Set(searchResults.villages.map((sv) => sv.slug));
      const postVillageIds = new Set(
        searchResults.posts.map((p) => p.villageId).filter(Boolean) as string[]
      );
      return base.filter(
        (v) =>
          matchedVillageIds.has(v.id) ||
          matchedSlugs.has(v.slug) ||
          postVillageIds.has(v.id)
      );
    }
    return base.filter((v) =>
      matchesVietnameseQuery(
        searchQuery,
        v.name,
        v.province,
        v.district,
        v.category,
        v.short_description
      )
    );
  }, [regionVillages, selectedProvince, searchResults, searchQuery]);
  const selectedVillage =
    visibleVillages.find((v) => v.id === selectedId) ?? visibleVillages[0];

  const activeMapSource = selectedProvince && PROVINCE_MAP_ASSETS[selectedProvince]
    ? PROVINCE_MAP_ASSETS[selectedProvince]
    : region !== 'Tất cả'
      ? REGION_MAP_ASSETS[region]
      : HERITAGE_ASSETS.vietnamMap;

  const activeMapLabel = selectedProvince
    ? selectedProvince
    : region !== 'Tất cả'
      ? region
      : 'Việt Nam';

  const getPinPosition = (villageId: string, fallback: MapCoord): MapCoord => {
    if (selectedProvince && PROVINCE_PIN_POSITIONS[villageId]) {
      return PROVINCE_PIN_POSITIONS[villageId];
    }
    if (region !== 'Tất cả' && REGION_PIN_POSITIONS[villageId]) {
      return REGION_PIN_POSITIONS[villageId];
    }
    return fallback;
  };

  const handleSelectRegion = (nextRegion: 'Tất cả' | Region) => {
    setRegion(nextRegion);
    setSelectedProvince(null);
  };

  const isSaved = selectedVillage
    ? user.saved_village_ids.includes(selectedVillage.id)
    : false;

  return (
    <HeritageMobileCanvas showTopClouds={false} showBottomWaves>
      <SafeAreaView style={styles.safe}>
        <View
          style={[
            styles.container,
            {
              paddingHorizontal: screenPadding,
              paddingBottom: contentPaddingBottom,
              maxWidth: maxContentWidth,
              width: '100%',
              alignSelf: 'center',
            },
          ]}
        >
          <View style={styles.topBar}>
            <Text style={styles.title}>Bản đồ làng nghề</Text>
            <ApexIcon
              name="mapPin"
              size={22}
              variant="filled"
              color={colors.brand.jadeGreen}
            />
          </View>

          <SearchAutocompleteBar
            value={searchQuery}
            onChangeText={setSearchQuery}
            onSubmit={(q) => void executeSearch(q)}
            onClear={clearSearch}
            suggestions={suggestions}
            isLoading={isSearching}
            onSelectSuggestion={(item) => {
              if (item.type === 'village') {
                setSelectedId(item.id);
                void executeSearch(item.title);
              } else {
                void executeSearch(item.title);
              }
            }}
            placeholder="Tìm làng nghề trên bản đồ..."
            style={{ marginBottom: 10 }}
          />

          <HybridFilterBar
            dropdownTitle="Vùng miền"
            options={REGIONS.map((r) => ({ key: r, label: r }))}
            selectedKey={region}
            onSelect={(key) => handleSelectRegion(key as 'Tất cả' | Region)}
            secondaryFilter={{
              title: 'Nghề thủ công',
              options: CRAFT_CATEGORIES.map((c) => ({ key: c, label: c })),
              selectedKey: craftCategory,
              onSelect: (key) =>
                setCraftCategory(key as 'Tất cả' | CraftCategory),
            }}
            tertiaryFilter={{
              title: 'Tỉnh / Thành phố',
              options: [
                { key: 'ALL', label: `Toàn ${region}` },
                ...getProvincesForRegion(region).map((p) => ({
                  key: p,
                  label: p,
                })),
              ],
              selectedKey: selectedProvince ?? 'ALL',
              onSelect: (key) =>
                setSelectedProvince(key === 'ALL' ? null : key),
            }}
            getTertiaryFilter={(draftRegion) => {
              if (draftRegion === 'Tất cả') return undefined;
              const provinces = getProvincesForRegion(draftRegion);
              if (provinces.length === 0) return undefined;
              return {
                title: 'Tỉnh / Thành phố',
                options: [
                  { key: 'ALL', label: `Toàn ${draftRegion}` },
                  ...provinces.map((p) => ({ key: p, label: p })),
                ],
                selectedKey:
                  draftRegion === region ? selectedProvince ?? 'ALL' : 'ALL',
                onSelect: (key) =>
                  setSelectedProvince(key === 'ALL' ? null : key),
              };
            }}
            onResetAll={() => {
              setSelectedProvince(null);
              clearAllFilters();
            }}
          />

          <StateContainer uiState={uiState} onRetry={() => setUiState('loaded')}>
            {/* Full AI Watercolor Vietnam / Region / Province Map */}
            <View style={styles.mapCanvas}>
              <Animated.View
                style={[
                  styles.mapImg,
                  { transform: [{ scale: mapZoomAnim }] },
                ]}
              >
                <Image
                  source={activeMapSource}
                  style={styles.mapImg}
                  resizeMode="cover"
                />
              </Animated.View>

              <View style={styles.mapOverlayBar}>
                <View style={[styles.scopeBadge, SOFT_SHADOW]}>
                  <Text style={styles.scopeBadgeText}>{activeMapLabel}</Text>
                </View>
                <View style={styles.overlayActions}>
                  {hasActiveFilters && (
                    <Pressable
                      onPress={() => {
                        setSelectedProvince(null);
                        clearAllFilters();
                      }}
                      style={[styles.clearFilterBtn, SOFT_SHADOW]}
                    >
                      <Text style={styles.clearFilterText}>Xóa bộ lọc</Text>
                    </Pressable>
                  )}
                  {(selectedProvince !== null || region !== 'Tất cả') && (
                    <Pressable
                      onPress={() =>
                        selectedProvince
                          ? setSelectedProvince(null)
                          : handleSelectRegion('Tất cả')
                      }
                      style={[styles.backScopeBtn, SOFT_SHADOW]}
                    >
                      <Text style={styles.backScopeText}>
                        {selectedProvince ? `← ${region}` : '← Toàn quốc'}
                      </Text>
                    </Pressable>
                  )}
                </View>
              </View>

              {visibleVillages.map((v) => {
                const active = selectedVillage?.id === v.id;
                const pos = getPinPosition(v.id, v.map_pos);
                return (
                  <Pressable
                    key={v.id}
                    onPress={() => setSelectedId(v.id)}
                    style={[
                      styles.pinWrap,
                      {
                        left: `${pos.x}%`,
                        top: `${pos.y}%`,
                        zIndex: active ? 20 : 1,
                      },
                    ]}
                  >
                    <View
                      style={[
                        styles.pinCircle,
                        SOFT_SHADOW,
                        {
                          backgroundColor:
                            v.pin_variant === 'jade'
                              ? colors.brand.jadeGreen
                              : colors.brand.gold,
                          transform: [{ scale: active ? 1.25 : 1 }],
                        },
                      ]}
                    >
                      <ApexIcon
                        name="mapPin"
                        size={16}
                        variant="filled"
                        color={
                          v.pin_variant === 'jade'
                            ? colors.surface.white
                            : colors.brand.deepGreen
                        }
                      />
                    </View>
                    {active && (
                      <View style={[styles.pinLabelBox, SOFT_SHADOW]}>
                        <Text style={styles.pinLabel}>
                          {v.name.replace(/^Làng\s+/i, '').replace(/^./, (c) => c.toUpperCase())}
                        </Text>
                      </View>
                    )}
                  </Pressable>
                );
              })}
            </View>

            {/* Soft Elevated Floating Preview Card */}
            {selectedVillage ? (
              <View style={[styles.previewCard, SOFT_SHADOW]}>
                <Image
                  source={{ uri: selectedVillage.hero_image }}
                  style={styles.previewImg}
                />
                <View style={styles.previewBody}>
                  <View style={styles.previewTopRow}>
                    <Text numberOfLines={1} style={styles.previewTitle}>
                      {selectedVillage.name.replace(/^Làng\s+/i, '').replace(/^./, (c) => c.toUpperCase())} -{' '}
                      {selectedVillage.district}
                    </Text>
                    <TactilePressable
                      onPress={() => toggleSaveVillage(selectedVillage.id)}
                      hitSlop={8}
                      scaleTo={0.86}
                    >
                      <ApexIcon
                        name="heart"
                        size={20}
                        variant={isSaved ? 'filled' : 'outline'}
                        color={
                          isSaved
                            ? colors.semantic.error
                            : colors.brand.jadeGreen
                        }
                      />
                    </TactilePressable>
                  </View>
                  <Text style={styles.previewSub}>
                    Di sản làng nghề truyền thống · {selectedVillage.heritage_age}
                  </Text>
                  <PrimaryButton
                    label="Khám phá"
                    iconRight="arrow-forward"
                    onPress={() =>
                      router.push(`/villages/${selectedVillage.slug}`)
                    }
                    style={{ paddingVertical: 8, marginTop: 8 }}
                  />
                </View>
              </View>
            ) : (
              <View style={[styles.emptyRegion, SOFT_SHADOW]}>
                <Text style={styles.previewSub}>
                  {searchQuery.trim().length > 0
                    ? `Không tìm thấy làng nghề khớp với “${searchQuery}”.`
                    : `Chưa có làng nghề thí điểm tại ${region} trong Phase 1.`}
                </Text>
                {hasActiveFilters && (
                  <PrimaryButton
                    label="Xóa bộ lọc"
                    onPress={() => {
                      setSelectedProvince(null);
                      clearAllFilters();
                    }}
                    style={{ marginTop: 10, paddingVertical: 8 }}
                  />
                )}
              </View>
            )}
          </StateContainer>
        </View>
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
  container: {
    flex: 1,
    ...(Platform.OS === 'web' ? { minHeight: 0 } : {}),
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 112,
    gap: 10,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.brand.deepGreen,
    fontFamily: SERIF_FONT,
  },
  filterRow: {
    gap: 8,
    paddingVertical: 2,
  },
  mapCanvas: {
    flex: 1,
    minHeight: 220,
    borderRadius: 24,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: colors.surface.cream,
  },
  overlayActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  clearFilterBtn: {
    backgroundColor: colors.surface.white,
    borderWidth: 1,
    borderColor: colors.brand.gold,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radii.pill,
  },
  clearFilterText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: colors.brand.deepGreen,
  },
  mapImg: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    width: '100%',
    height: '100%',
  },
  mapOverlayBar: {
    position: 'absolute',
    top: 12,
    left: 12,
    right: 12,
    zIndex: 30,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  scopeBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: radii.pill,
  },
  scopeBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.brand.deepGreen,
    fontFamily: SERIF_FONT,
  },
  backScopeBtn: {
    backgroundColor: colors.brand.deepGreen,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: radii.pill,
  },
  backScopeText: {
    fontSize: 11.5,
    fontWeight: '600',
    color: colors.surface.white,
  },
  pinWrap: {
    position: 'absolute',
    width: 140,
    marginLeft: -70,
    marginTop: -17,
    alignItems: 'center',
  },
  pinCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 2,
    borderColor: colors.surface.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pinLabelBox: {
    marginTop: 4,
    backgroundColor: colors.surface.white,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radii.pill,
  },
  pinLabel: { fontSize: 10.5, fontWeight: '700', color: colors.brand.deepGreen },
  previewCard: {
    flexDirection: 'row',
    gap: 12,
    backgroundColor: colors.surface.white,
    borderRadius: 22,
    padding: 12,
  },
  previewImg: { width: 88, height: 94, borderRadius: 16 },
  previewBody: { flex: 1, justifyContent: 'space-between' },
  previewTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  previewTitle: {
    fontSize: 14.5,
    fontWeight: '700',
    color: colors.brand.deepGreen,
    flex: 1,
  },
  previewSub: { fontSize: 12, color: colors.text.secondary },
  emptyRegion: {
    padding: 18,
    backgroundColor: colors.surface.white,
    borderRadius: 20,
    alignItems: 'center',
  },
});
