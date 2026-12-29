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
    visibleVillages.find((v) => v.id === selectedId) ?? null;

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

  const selectedProvinceAsset = resolveProvinceMapAsset(selectedProvince);
  const effectiveRegionForProvince: Region | null =
    region !== 'Tất cả'
      ? region
      : selectedProvince
        ? findRegionForProvince(selectedProvince)
        : null;

  const activeMapSource = selectedProvinceAsset
    ? selectedProvinceAsset
    : effectiveRegionForProvince
      ? REGION_MAP_ASSETS[effectiveRegionForProvince]
      : HERITAGE_ASSETS.vietnamMap;

  const activeMapLabel = selectedProvince
    ? selectedProvince
    : region !== 'Tất cả'
      ? region
      : 'Việt Nam';

  const getPinPosition = (v: Village): MapCoord => {
    if (selectedProvince && selectedProvinceAsset && PROVINCE_PIN_POSITIONS[v.slug]) {
      return PROVINCE_PIN_POSITIONS[v.slug];
    }
    if (effectiveRegionForProvince && REGION_PIN_POSITIONS[v.slug]) {
      return REGION_PIN_POSITIONS[v.slug];
    }
    return v.map_pos;
  };

  const clampPan = (x: number, y: number, scale: number) => {
    const maxX = ((scale - 1) * mapSize.current.width) / 2;
    const maxY = ((scale - 1) * mapSize.current.height) / 2;
    return {
      x: clamp(x, -maxX, maxX),
      y: clamp(y, -maxY, maxY),
    };
  };

  const applyViewport = (
    nextScale: number,
    nextX: number,
    nextY: number,
    animate = true
  ) => {
    const clampedScale = clamp(nextScale, MIN_SCALE, MAX_SCALE);
    const clamped = clampPan(nextX, nextY, clampedScale);
    currentScale.current = clampedScale;
    currentPan.current = clamped;
    setZoomScale(Number(clampedScale.toFixed(2)));

    if (!animate) {
      scaleAnim.setValue(clampedScale);
      panAnim.setValue(clamped);
      return;
    }

    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: clampedScale,
        useNativeDriver: true,
        tension: 65,
        friction: 11,
      }),
      Animated.spring(panAnim, {
        toValue: clamped,
        useNativeDriver: true,
        tension: 65,
        friction: 11,
      }),
    ]).start();
  };

  const handleSelectRegion = (nextRegion: 'Tất cả' | Region) => {
    setRegion(nextRegion);
    setSelectedProvince(null);
    setProvinceMenuOpen(false);
    applyViewport(1, 0, 0, true);
    const firstInRegion = allVillages.find(
      (v) =>
        (nextRegion === 'Tất cả' || v.region === nextRegion) &&
        (craftCategory === 'Tất cả' || v.category === craftCategory)
    );
    setSelectedId(firstInRegion?.id ?? null);
  };

  const handleSelectProvince = (province: string | null) => {
    if (province && region === 'Tất cả') {
      const inferredRegion = findRegionForProvince(province);
      if (inferredRegion) setRegion(inferredRegion);
    }
    setSelectedProvince(province);
    setProvinceMenuOpen(false);
    applyViewport(1, 0, 0, true);
    const pool = province ? allVillages : regionVillages;
    const firstInProvince = pool.find(
      (v) =>
        (!province ||
          normalizeProvinceName(v.province).toLowerCase() ===
            normalizeProvinceName(province).toLowerCase()) &&
        (craftCategory === 'Tất cả' || v.category === craftCategory)
    );
    setSelectedId(firstInProvince?.id ?? null);
  };

  const handleResetAllFilters = () => {
    setRegion('Tất cả');
    setCraftCategory('Tất cả');
    setSelectedProvince(null);
    setSearchQuery('');
    setProvinceMenuOpen(false);
    applyViewport(1, 0, 0, true);
    setSelectedId(allVillages[0]?.id ?? null);
  };

  const handleMapTap = (evt: GestureResponderEvent) => {
    const now = evt.timeStamp;
    if (now - lastTapRef.current < 280) {
      if (currentScale.current > 1.2) {
        applyViewport(1, 0, 0, true);
      } else {
        applyViewport(2, currentPan.current.x, currentPan.current.y, true);
      }
    }
    lastTapRef.current = now;
  };

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: (evt) =>
        evt.nativeEvent.touches.length >= 2,
      onMoveShouldSetPanResponder: (evt, gs) =>
        evt.nativeEvent.touches.length >= 2 ||
        (currentScale.current > 1 &&
          (Math.abs(gs.dx) > 4 || Math.abs(gs.dy) > 4)),
      onPanResponderGrant: (evt) => {
        const touches = evt.nativeEvent.touches;
        gestureState.current.lastTouchCount = touches.length;
        gestureState.current.startPanX = currentPan.current.x;
        gestureState.current.startPanY = currentPan.current.y;
        gestureState.current.startScale = currentScale.current;
        if (touches.length >= 2) {
          gestureState.current.isPinching = true;
          gestureState.current.startDistance = getTouchDistance(
            touches[0],
            touches[1]
          );
        } else {
          gestureState.current.isPinching = false;
        }
      },
      onPanResponderMove: (evt, gs) => {
        const touches = evt.nativeEvent.touches;
        if (touches.length >= 2) {
          const dist = getTouchDistance(touches[0], touches[1]);
          if (
            !gestureState.current.isPinching ||
            gestureState.current.lastTouchCount < 2
          ) {
            gestureState.current.isPinching = true;
            gestureState.current.startDistance = dist;
            gestureState.current.startScale = currentScale.current;
            gestureState.current.startPanX = currentPan.current.x;
            gestureState.current.startPanY = currentPan.current.y;
          } else if (gestureState.current.startDistance > 0) {
            const ratio = dist / gestureState.current.startDistance;
            const nextScale = clamp(
              gestureState.current.startScale * ratio,
              MIN_SCALE,
              MAX_SCALE
            );
            const clamped = clampPan(
              currentPan.current.x,
              currentPan.current.y,
              nextScale
            );
            currentScale.current = nextScale;
            currentPan.current = clamped;
            scaleAnim.setValue(nextScale);
            panAnim.setValue(clamped);
          }
          gestureState.current.lastTouchCount = touches.length;
          return;
        }

        if (gestureState.current.isPinching && touches.length === 1) {
          gestureState.current.isPinching = false;
          gestureState.current.startPanX = currentPan.current.x - gs.dx;
          gestureState.current.startPanY = currentPan.current.y - gs.dy;
        }

        const clamped = clampPan(
          gestureState.current.startPanX + gs.dx,
          gestureState.current.startPanY + gs.dy,
          currentScale.current
        );
        currentPan.current = clamped;
        panAnim.setValue(clamped);
        gestureState.current.lastTouchCount = touches.length;
      },
      onPanResponderRelease: () => {
        gestureState.current.isPinching = false;
        gestureState.current.lastTouchCount = 0;
        applyViewport(
          currentScale.current,
          currentPan.current.x,
          currentPan.current.y,
          false
        );
      },
      onPanResponderTerminate: () => {
        gestureState.current.isPinching = false;
        gestureState.current.lastTouchCount = 0;
        applyViewport(
          currentScale.current,
          currentPan.current.x,
          currentPan.current.y,
          false
        );
      },
    })
  ).current;

  const handleMapLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    if (width > 0 && height > 0) {
      mapSize.current = { width, height };
      setMapDims({ width, height });
    }
  };

  const formatCostAndDuration = (v: Village) => {
    const cost = v.estimated_cost?.trim();
    const duration = v.suggested_duration?.trim();
    if (cost && duration) return `${duration} · ${cost}`;
    if (cost) return cost;
    if (duration) return duration;
    return 'Chi phí / Thời gian: Đang cập nhật';
  };

  const handleOpenDirections = async (v: Village) => {
    const destination =
      Number.isFinite(v.lat) && Number.isFinite(v.lng)
        ? `${v.lat},${v.lng}`
        : encodeURIComponent(`${v.name}, ${v.district}, ${v.province}`);
    const url = `https://www.google.com/maps/dir/?api=1&destination=${destination}`;
    try {
      await Linking.openURL(url);
    } catch {
      Alert.alert(
        'Không thể mở Google Maps',
        'Vui lòng kiểm tra kết nối hoặc cài đặt ứng dụng Google Maps.'
      );
    }
  };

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
                      styles.provinceMenuItemText,
                      {
                        left: `${pos.x}%`,
                        top: `${pos.y}%`,
                        zIndex: active ? 20 : 1,
                      },
                    ]}
                  >
                    Toàn {region}
                  </Text>
                  {!selectedProvince && (
                    <Ionicons
                      name="checkmark"
                      size={16}
                      color={theme.accent}
                    />
                  )}
                </Pressable>
                {availableProvinces.map((prov, idx) => (
                  <Pressable
                    key={prov}
                    onPress={() => handleSelectProvince(prov)}
                    style={[
                      styles.provinceMenuItem,
                      { borderBottomColor: theme.border },
                      idx === availableProvinces.length - 1 && {
                        borderBottomWidth: 0,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.provinceMenuItemText,
                        {
                          color:
                            selectedProvince === prov
                              ? theme.accent
                              : theme.textPrimary,
                        },
                      ]}
                    >
                      {prov}
                    </Text>
                    {selectedProvince === prov && (
                      <Ionicons
                        name="checkmark"
                        size={16}
                        color={theme.accent}
                      />
                    )}
                  </Pressable>
                ))}
              </View>
            )}

          <SearchBar
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Tìm làng nghề trên bản đồ..."
          />

          <HybridFilterBar
            options={REGIONS.map((r) => ({ key: r, label: r }))}
            selectedKey={region}
            onSelect={(key) => handleSelectRegion(key as 'Tất cả' | Region)}
            dropdownTitle="Vùng miền"
            secondaryFilter={{
              title: 'Nghề thủ công',
              options: CRAFT_CATEGORIES.map((c) => ({ key: c, label: c })),
              selectedKey: craftCategory,
              onSelect: (key) =>
                setCraftCategory(key as 'Tất cả' | CraftCategory),
            }}
            tertiaryFilter={
              region !== 'Tất cả' && availableProvinces.length > 0
                ? {
                    title: 'Tỉnh / Thành phố',
                    options: [
                      { key: 'ALL', label: `Toàn ${region}` },
                      ...availableProvinces.map((p) => ({ key: p, label: p })),
                    ],
                    selectedKey: selectedProvince ?? 'ALL',
                    onSelect: (key) =>
                      handleSelectProvince(key === 'ALL' ? null : key),
                  }
                : undefined
            }
            getTertiaryFilter={(draftRegion) => {
              const provs = getFixedProvincesForRegion(draftRegion);
              if (draftRegion === 'Tất cả' || provs.length === 0) {
                return undefined;
              }
              return {
                title: 'Tỉnh / Thành phố',
                options: [
                  { key: 'ALL', label: `Toàn ${draftRegion}` },
                  ...provs.map((p) => ({ key: p, label: p })),
                ],
                selectedKey:
                  draftRegion === region ? selectedProvince ?? 'ALL' : 'ALL',
                onSelect: (key) =>
                  handleSelectProvince(key === 'ALL' ? null : key),
              };
            }}
            onResetAll={handleResetAllFilters}
          />

          <StateContainer
            uiState={mapLoading ? 'loading' : mapError ? 'error' : 'loaded'}
            onRetry={() => setMapError(null)}
          >
            <View
              style={[styles.mapCanvas, { borderColor: theme.border }]}
              onLayout={handleMapLayout}
              {...panResponder.panHandlers}
            >
              <Animated.View
                style={[
                  styles.mapViewport,
                  {
                    transform: [
                      { translateX: panAnim.x },
                      { translateY: panAnim.y },
                      { scale: scaleAnim },
                    ],
                  },
                ]}
              >
                <Pressable style={styles.mapBackdropTap} onPress={handleMapTap}>
                  <Image
                    source={activeMapSource}
                    style={styles.mapImg}
                    resizeMode="cover"
                  />
                </Pressable>
              </Animated.View>

              {/* Crisp vector markers rendered outside scaleAnim so they never pixelate */}
              <View pointerEvents="box-none" style={styles.markersOverlay}>
                {visibleVillages.map((v) => {
                  const active = selectedVillage?.id === v.id;
                  const coord = getPinPosition(v);
                  const dx = (coord.x / 100 - 0.5) * mapDims.width;
                  const dy = (coord.y / 100 - 0.5) * mapDims.height;
                  const tx = Animated.add(
                    panAnim.x,
                    Animated.multiply(dx, scaleAnim)
                  );
                  const ty = Animated.add(
                    panAnim.y,
                    Animated.multiply(dy, scaleAnim)
                  );

                  return (
                    <Animated.View
                      key={v.id}
                      style={[
                        styles.pinWrap,
                        {
                          left: mapDims.width / 2,
                          top: mapDims.height / 2,
                          zIndex: active ? 20 : 2,
                          transform: [{ translateX: tx }, { translateY: ty }],
                        },
                      ]}
                    >
                      <Pressable
                        onPress={() => setSelectedId(v.id)}
                        hitSlop={8}
                        style={styles.pinHit}
                      >
                        <View style={styles.photoPinAnchor}>
                          {active && <PulsePinRing size={48} />}
                          <View
                            style={[
                              styles.photoPinRing,
                              SOFT_SHADOW,
                              active && styles.photoPinRingActive,
                            ]}
                          >
                            <Image
                              source={{ uri: v.hero_image }}
                              style={styles.photoPinImg}
                            />
                            {(villageSocialStats[v.slug]?.count ?? 0) > 0 && (
                              <View style={styles.photoPinCountBadge}>
                                <Text style={styles.photoPinCountText}>
                                  {villageSocialStats[v.slug].count}
                                </Text>
                              </View>
                            )}
                          </View>
                        </View>
                        <View
                          style={[
                            styles.pinLabelBox,
                            SOFT_SHADOW,
                            active && styles.pinLabelBoxActive,
                          ]}
                        >
                          <Text
                            style={[
                              styles.pinLabel,
                              active && styles.pinLabelActive,
                            ]}
                            numberOfLines={1}
                          >
                            {v.name
                              .replace(/^Làng\s+/i, '')
                              .replace(/^./, (c) => c.toUpperCase())}
                          </Text>
                        </View>
                      </Pressable>
                    </Animated.View>
                  );
                })}
              </View>

              {/* Floating Scope Badge & Quick Back Button */}
              <View pointerEvents="box-none" style={styles.mapScopeOverlay}>
                <View style={[styles.scopeBadge, SOFT_SHADOW]}>
                  <Text style={styles.scopeBadgeText} numberOfLines={1}>
                    {activeMapLabel}
                  </Text>
                </View>
                {(selectedProvince !== null || region !== 'Tất cả') && (
                  <Pressable
                    onPress={() =>
                      selectedProvince
                        ? handleSelectProvince(null)
                        : handleSelectRegion('Tất cả')
                    }
                    style={[styles.backScopeBtn, SOFT_SHADOW]}
                  >
                    <Text style={styles.backScopeText}>
                      {selectedProvince
                        ? `← ${region !== 'Tất cả' ? region : 'Toàn quốc'}`
                        : '← Toàn quốc'}
                    </Text>
                  </Pressable>
                )}
              </View>

              {/* Smooth Zoom & Reset Controls */}
              <View style={styles.zoomControls}>
                <Pressable
                  onPress={() =>
                    applyViewport(
                      currentScale.current + 0.4,
                      currentPan.current.x,
                      currentPan.current.y
                    )
                  }
                  style={[styles.zoomBtn, SOFT_SHADOW]}
                  accessibilityLabel="Phóng to bản đồ"
                >
                  <Ionicons
                    name="add"
                    size={18}
                    color={colors.brand.deepGreen}
                  />
                </Pressable>
                <Pressable
                  onPress={() =>
                    applyViewport(
                      currentScale.current - 0.4,
                      currentPan.current.x,
                      currentPan.current.y
                    )
                  }
                  style={[styles.zoomBtn, SOFT_SHADOW]}
                  accessibilityLabel="Thu nhỏ bản đồ"
                >
                  <Ionicons
                    name="remove"
                    size={18}
                    color={colors.brand.deepGreen}
                  />
                </Pressable>
                {zoomScale > 1 && (
                  <Pressable
                    onPress={() => applyViewport(1, 0, 0)}
                    style={[styles.zoomBtn, SOFT_SHADOW]}
                    accessibilityLabel="Đặt lại góc nhìn"
                  >
                    <Ionicons
                      name="locate-outline"
                      size={16}
                      color={colors.brand.jadeGreen}
                    />
                  </Pressable>
                )}
              </View>
            </View>

            {/* Quick-Info Popup / Drawer on Marker Click */}
            {visibleVillages.length === 0 ? (
              <View
                style={[
                  styles.emptyRegion,
                  SOFT_SHADOW,
                  {
                    backgroundColor: theme.surfaceCard,
                    borderColor: theme.border,
                  },
                ]}
              >
                <Text
                  style={[styles.previewSub, { color: theme.textSecondary }]}
                >
                  Chưa có làng nghề nào tại {selectedProvince ?? region}.
                </Text>
                <Pressable onPress={handleResetAllFilters}>
                  <Text
                    style={[styles.clearFilterLink, { color: theme.accent }]}
                  >
                    Xóa bộ lọc
                  </Text>
                </Pressable>
              </View>
            ) : selectedVillage ? (
              <View
                style={[
                  styles.socialCard,
                  SOFT_SHADOW,
                  {
                    backgroundColor: theme.surfaceCard,
                    borderColor: theme.border,
                  },
                ]}
              >
                {/* Top Row: Thumbnail + Info + Social Proof */}
                <View style={styles.socialCardTop}>
                  <Image
                    source={{ uri: selectedVillage.hero_image }}
                    style={styles.socialThumb}
                  />
                  <View style={styles.socialInfo}>
                    <View style={styles.previewTopRow}>
                      <Text
                        numberOfLines={1}
                        style={[
                          styles.previewTitle,
                          { color: theme.textPrimary },
                        ]}
                      >
                        {selectedVillage.name}
                      </Text>
                      <View style={styles.categoryPill}>
                        <Text style={styles.categoryPillText}>
                          {selectedVillage.category}
                        </Text>
                      </View>
                      <Pressable
                        onPress={() => setSelectedId(null)}
                        hitSlop={8}
                        accessibilityLabel="Đóng thẻ thông tin"
                      >
                        <Ionicons
                          name="close"
                          size={17}
                          color={theme.textSecondary}
                        />
                      </Pressable>
                    </View>

                    <View style={styles.metaLineRow}>
                      <Ionicons
                        name="location-sharp"
                        size={12}
                        color={theme.accent}
                      />
                      <Text
                        numberOfLines={1}
                        style={[
                          styles.previewLocation,
                          { color: theme.textSecondary },
                        ]}
                      >
                        {selectedVillage.district
                          ? `${selectedVillage.district}, ${selectedVillage.province}`
                          : selectedVillage.province}{' '}
                        · {formatCostAndDuration(selectedVillage)}
                      </Text>
                    </View>

                    {/* Social Proof Strip */}
                    <View style={styles.socialProofRow}>
                      <View style={styles.avatarStack}>
                        {(
                          villageSocialStats[selectedVillage.slug]?.initials
                            .length
                            ? villageSocialStats[selectedVillage.slug].initials
                            : ['M', 'A', 'T']
                        ).map((letter, idx) => (
                          <View
                            key={`${letter}-${idx}`}
                            style={[
                              styles.miniAvatar,
                              {
                                marginLeft: idx === 0 ? 0 : -6,
                                backgroundColor:
                                  idx === 0
                                    ? colors.brand.jadeGreen
                                    : idx === 1
                                      ? colors.brand.gold
                                      : colors.brand.brown,
                              },
                            ]}
                          >
                            <Text
                              style={[
                                styles.miniAvatarText,
                                idx === 1 && { color: colors.brand.deepGreen },
                              ]}
                            >
                              {letter}
                            </Text>
                          </View>
                        ))}
                      </View>
                      <Text
                        numberOfLines={1}
                        style={[
                          styles.socialProofText,
                          { color: theme.textSecondary },
                        ]}
                      >
                        {(villageSocialStats[selectedVillage.slug]?.count ?? 0) >
                        0
                          ? `${villageSocialStats[selectedVillage.slug].count} bài chia sẻ cộng đồng`
                          : 'Khám phá câu chuyện nghệ nhân'}
                      </Text>
                    </View>
                  </View>
                </View>

                {/* Bottom Row: Full-Width 1-Line 4-Action Social Bar */}
                <View
                  style={[
                    styles.socialActionBar,
                    { borderTopColor: theme.border },
                  ]}
                >
                  <BookmarkPopButton
                    saved={isSaved}
                    onPress={() => toggleSaveVillage(selectedVillage.id)}
                    size={40}
                  />

                  <TactilePressable
                    onPress={() => router.push('/(tabs)/feed')}
                    scaleTo={0.9}
                    accessibilityLabel="Xem bảng tin cộng đồng"
                    style={[
                      styles.iconActionBtn,
                      {
                        backgroundColor: theme.isDark
                          ? 'rgba(255,255,255,0.08)'
                          : colors.surface.parchment,
                      },
                    ]}
                  >
                    <Ionicons
                      name="chatbubble-ellipses-outline"
                      size={18}
                      color={theme.accent}
                    />
                  </TactilePressable>

                  <TactilePressable
                    onPress={() => void handleOpenDirections(selectedVillage)}
                    scaleTo={0.96}
                    style={styles.directionsPillBtn}
                  >
                    <Ionicons
                      name="navigate-outline"
                      size={14}
                      color={colors.brand.deepGreen}
                    />
                    <Text numberOfLines={1} style={styles.directionsPillText}>
                      Đường đi
                    </Text>
                  </TactilePressable>

                  <TactilePressable
                    onPress={() =>
                      router.push(`/villages/${selectedVillage.slug}`)
                    }
                    scaleTo={0.96}
                    style={styles.detailPillBtn}
                  >
                    <Text numberOfLines={1} style={styles.detailPillText}>
                      Chi tiết
                    </Text>
                    <Ionicons
                      name="arrow-forward"
                      size={14}
                      color={colors.surface.white}
                    />
                  </TactilePressable>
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
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    fontSize: 25,
    fontWeight: '700',
    fontFamily: SERIF_FONT,
  },
  subTitle: {
    fontSize: 13.5,
    marginTop: 2,
  },
  provinceDropdownBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: radii.pill,
    borderWidth: 1,
    maxWidth: 150,
  },
  provinceDropdownText: {
    fontSize: 13.5,
    fontWeight: '700',
  },
  provinceMenu: {
    position: 'absolute',
    top: 62,
    right: 16,
    minWidth: 185,
    borderRadius: radii.lg,
    borderWidth: 1,
    zIndex: 50,
    elevation: 16,
    overflow: 'hidden',
  },
  provinceMenuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderBottomWidth: 1,
  },
  provinceMenuItemText: {
    fontSize: 14,
    fontWeight: '600',
  },
  mapScopeOverlay: {
    position: 'absolute',
    top: 12,
    left: 12,
    right: 60,
    zIndex: 30,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 6,
  },
  scopeBadge: {
    backgroundColor: 'rgba(255, 253, 245, 0.94)',
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.border.subtle,
  },
  scopeBadgeText: {
    fontSize: 13,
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
    borderWidth: 1,
    backgroundColor: '#E8EBD8',
    position: 'relative',
  },
  mapViewport: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  mapBackdropTap: {
    flex: 1,
    width: '100%',
    height: '100%',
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
    width: '100%',
    height: '100%',
  },
  markersOverlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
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
    marginLeft: -24,
    marginTop: -24,
    alignItems: 'center',
  },
  pinHit: {
    alignItems: 'center',
  },
  photoPinAnchor: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  photoPinRing: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 2.5,
    borderColor: colors.surface.white,
    backgroundColor: colors.surface.parchment,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  photoPinRingActive: {
    borderColor: colors.brand.jadeGreen,
    transform: [{ scale: 1.12 }],
  },
  photoPinImg: {
    width: 39,
    height: 39,
    borderRadius: 19.5,
  },
  photoPinCountBadge: {
    position: 'absolute',
    top: -4,
    right: -5,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    paddingHorizontal: 4,
    backgroundColor: colors.brand.jadeGreen,
    borderWidth: 1.5,
    borderColor: colors.surface.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  photoPinCountText: {
    fontSize: 9.5,
    fontWeight: '700',
    color: colors.surface.white,
  },
  pinLabelBox: {
    marginTop: 3,
    backgroundColor: 'rgba(255, 253, 245, 0.95)',
    paddingHorizontal: 8,
    paddingVertical: 2.5,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    maxWidth: 120,
  },
  pinLabelBoxActive: {
    backgroundColor: colors.brand.jadeGreen,
    borderColor: colors.brand.jadeGreen,
  },
  pinLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.brand.deepGreen,
  },
  pinLabelActive: {
    color: colors.surface.white,
  },
  zoomControls: {
    position: 'absolute',
    top: 12,
    right: 12,
    gap: 8,
    zIndex: 30,
  },
  zoomBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.surface.white,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyRegion: {
    borderRadius: radii.xl,
    borderWidth: 1,
    padding: 16,
    alignItems: 'center',
    gap: 6,
  },
  clearFilterLink: {
    fontSize: 13,
    fontWeight: '700',
  },
  socialCard: {
    borderRadius: radii.xl,
    borderWidth: 1,
    padding: 12,
    gap: 10,
  },
  socialCardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },
  socialThumb: {
    width: 60,
    height: 60,
    borderRadius: 16,
    backgroundColor: colors.surface.parchment,
  },
  socialInfo: {
    flex: 1,
    gap: 4,
  },
  previewTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  previewTitle: {
    flex: 1,
    fontSize: 16.5,
    fontWeight: '700',
  },
  categoryPill: {
    backgroundColor: colors.surface.jadeTint,
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: radii.pill,
  },
  categoryPillText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.brand.jadeGreen,
  },
  metaLineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  previewLocation: {
    flex: 1,
    fontSize: 13.5,
    fontWeight: '500',
  },
  previewSub: {
    fontSize: 13.5,
  },
  socialProofRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 1,
  },
  avatarStack: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  miniAvatar: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: colors.surface.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  miniAvatarText: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.surface.white,
  },
  socialProofText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '500',
  },
  socialActionBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingTop: 10,
    borderTopWidth: 1,
  },
  iconActionBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  directionsPillBtn: {
    height: 40,
    paddingHorizontal: 14,
    borderRadius: radii.pill,
    backgroundColor: colors.brand.goldSoft,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  directionsPillText: {
    fontSize: 13.5,
    fontWeight: '700',
    color: colors.brand.deepGreen,
  },
  detailPillBtn: {
    flex: 1,
    height: 40,
    paddingHorizontal: 14,
    borderRadius: radii.pill,
    backgroundColor: colors.brand.jadeGreen,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  detailPillText: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.surface.white,
  },
  mapHintBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: radii.lg,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  mapHintText: {
    flex: 1,
    fontSize: 13.5,
    lineHeight: 19,
  },
});
