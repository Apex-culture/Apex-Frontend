import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  type GestureResponderEvent,
  Image,
  type LayoutChangeEvent,
  Linking,
  PanResponder,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, radii, type Region, type Village } from '@apex/shared';
import {
  ApexIcon,
  FilterChip,
  GoldPillButton,
  HeritageMobileCanvas,
  PrimaryButton,
  SERIF_FONT,
  SOFT_SHADOW,
  StateContainer,
  TactilePressable,
  useResponsive,
} from '@/components/ui';
import { useMobileStore } from '@/services/MobileStoreContext';
import { VillageService } from '@/services/api/village.service';
import { useAppTheme } from '@/theme/useAppTheme';

const VIETNAM_MAP_IMG = require('../../assets/heritage/ai-vietnam-map.jpg');

const REGIONS: Array<'Tất cả' | Region> = [
  'Tất cả',
  'Miền Bắc',
  'Miền Trung',
  'Miền Nam',
];

const REGION_VIEWPORT: Record<
  'Tất cả' | Region,
  { scale: number; x: number; y: number }
> = {
  'Tất cả': { scale: 1, x: 0, y: 0 },
  'Miền Bắc': { scale: 1.65, x: 20, y: 88 },
  'Miền Trung': { scale: 1.65, x: -10, y: -6 },
  'Miền Nam': { scale: 1.65, x: 14, y: -92 },
};

const MIN_SCALE = 1;
const MAX_SCALE = 3;

function clamp(val: number, min: number, max: number) {
  return Math.max(min, Math.min(max, val));
}

function getTouchDistance(
  t1: { pageX: number; pageY: number },
  t2: { pageX: number; pageY: number }
) {
  return Math.hypot(t1.pageX - t2.pageX, t1.pageY - t2.pageY);
}

export default function HeritageMapScreen() {
  const router = useRouter();
  const { villages: storeVillages, user, toggleSaveVillage } = useMobileStore();
  const [apiVillages, setApiVillages] = useState<Village[] | null>(null);
  const [mapLoading, setMapLoading] = useState(false);
  const [mapError, setMapError] = useState<string | null>(null);
  const [region, setRegion] = useState<'Tất cả' | Region>('Tất cả');
  const [selectedId, setSelectedId] = useState<string | null>(
    storeVillages[0]?.id ?? null
  );
  const [zoomScale, setZoomScale] = useState(1);
  const { screenPadding, maxContentWidth } = useResponsive();
  const theme = useAppTheme();

  const scaleAnim = useRef(new Animated.Value(1)).current;
  const panAnim = useRef(new Animated.ValueXY({ x: 0, y: 0 })).current;
  const markerCounterScale = useMemo(
    () => Animated.divide(1, scaleAnim),
    [scaleAnim]
  );

  const mapSize = useRef({ width: 340, height: 320 });
  const currentPan = useRef({ x: 0, y: 0 });
  const currentScale = useRef(1);

  const gestureState = useRef({
    isPinching: false,
    pinchStartDist: 0,
    pinchStartScale: 1,
    panStartX: 0,
    panStartY: 0,
    lastTouchCount: 0,
    lastTapAt: 0,
  });

  useEffect(() => {
    let active = true;
    async function loadMapVillages() {
      setMapLoading(true);
      setMapError(null);
      try {
        const items = await VillageService.getApprovedMapVillages();
        if (active && items.length > 0) {
          setApiVillages(items);
          setSelectedId(items[0].id);
        }
      } catch {
        // Fallback smoothly to local mock villages when backend is offline
      } finally {
        if (active) setMapLoading(false);
      }
    }
    void loadMapVillages();
    return () => {
      active = false;
    };
  }, []);

  const sourceVillages = apiVillages ?? storeVillages;
  const visibleVillages = useMemo(
    () =>
      sourceVillages.filter(
        (v) =>
          v.status === 'PUBLISHED' &&
          Number.isFinite(v.lat) &&
          Number.isFinite(v.lng) &&
          (region === 'Tất cả' || v.region === region)
      ),
    [sourceVillages, region]
  );

  const selectedVillage = selectedId
    ? visibleVillages.find((v) => v.id === selectedId) ?? null
    : null;

  const isSaved = selectedVillage
    ? user.saved_village_ids.includes(selectedVillage.id)
    : false;

  const getClampedPan = (x: number, y: number, scale: number) => {
    const maxOffsetX = Math.max(0, ((scale - 1) * mapSize.current.width) / 2);
    const maxOffsetY = Math.max(0, ((scale - 1) * mapSize.current.height) / 2);
    return {
      x: clamp(x, -maxOffsetX, maxOffsetX),
      y: clamp(y, -maxOffsetY, maxOffsetY),
    };
  };

  const applyViewport = (
    nextScale: number,
    nextX: number,
    nextY: number,
    animate = true
  ) => {
    const clampedScale = clamp(nextScale, MIN_SCALE, MAX_SCALE);
    const clamped = getClampedPan(nextX, nextY, clampedScale);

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
        friction: 8,
        tension: 65,
      }),
      Animated.spring(panAnim, {
        toValue: clamped,
        useNativeDriver: true,
        friction: 8,
        tension: 65,
      }),
    ]).start();
  };

  const handleSelectRegion = (nextRegion: 'Tất cả' | Region) => {
    setRegion(nextRegion);
    const target = REGION_VIEWPORT[nextRegion];
    applyViewport(target.scale, target.x, target.y);
  };

  const handleMapTap = (evt: GestureResponderEvent) => {
    const now = evt.timeStamp;
    if (now - gestureState.current.lastTapAt < 280) {
      // Double-tap toggles 2.0x zoom <-> 1.0x overview like Google Maps
      if (currentScale.current > 1.35) {
        applyViewport(1, 0, 0);
      } else {
        applyViewport(2, currentPan.current.x, currentPan.current.y);
      }
      gestureState.current.lastTapAt = 0;
      return;
    }
    gestureState.current.lastTapAt = now;
    setSelectedId(null);
  };

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: (evt) =>
        evt.nativeEvent.touches.length >= 2,
      onMoveShouldSetPanResponder: (evt, gesture) =>
        evt.nativeEvent.touches.length >= 2 ||
        Math.abs(gesture.dx) > 3 ||
        Math.abs(gesture.dy) > 3,
      onPanResponderGrant: (evt) => {
        const touches = evt.nativeEvent.touches;
        gestureState.current.lastTouchCount = touches.length;
        gestureState.current.panStartX = currentPan.current.x;
        gestureState.current.panStartY = currentPan.current.y;

        if (touches.length >= 2) {
          gestureState.current.isPinching = true;
          gestureState.current.pinchStartDist = getTouchDistance(
            touches[0],
            touches[1]
          );
          gestureState.current.pinchStartScale = currentScale.current;
        } else {
          gestureState.current.isPinching = false;
        }
      },
      onPanResponderMove: (evt, gesture) => {
        const touches = evt.nativeEvent.touches;

        if (touches.length >= 2) {
          const dist = getTouchDistance(touches[0], touches[1]);
          if (
            !gestureState.current.isPinching ||
            gestureState.current.lastTouchCount < 2
          ) {
            gestureState.current.isPinching = true;
            gestureState.current.pinchStartDist = Math.max(1, dist);
            gestureState.current.pinchStartScale = currentScale.current;
          } else if (gestureState.current.pinchStartDist > 0) {
            const ratio = dist / gestureState.current.pinchStartDist;
            const nextScale = clamp(
              gestureState.current.pinchStartScale * ratio,
              MIN_SCALE,
              MAX_SCALE
            );
            const clamped = getClampedPan(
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

        // Smooth 1-finger pan (re-anchor if transitioning down from 2 fingers)
        if (gestureState.current.lastTouchCount >= 2) {
          gestureState.current.isPinching = false;
          gestureState.current.panStartX = currentPan.current.x - gesture.dx;
          gestureState.current.panStartY = currentPan.current.y - gesture.dy;
        }
        gestureState.current.lastTouchCount = touches.length;

        const nextPan = getClampedPan(
          gestureState.current.panStartX + gesture.dx,
          gestureState.current.panStartY + gesture.dy,
          currentScale.current
        );
        currentPan.current = nextPan;
        panAnim.setValue(nextPan);
      },
      onPanResponderRelease: () => {
        gestureState.current.isPinching = false;
        gestureState.current.lastTouchCount = 0;
        applyViewport(
          currentScale.current,
          currentPan.current.x,
          currentPan.current.y
        );
      },
      onPanResponderTerminate: () => {
        gestureState.current.isPinching = false;
        gestureState.current.lastTouchCount = 0;
        applyViewport(
          currentScale.current,
          currentPan.current.x,
          currentPan.current.y
        );
      },
    })
  ).current;

  const handleMapLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    if (width > 0 && height > 0) {
      mapSize.current = { width, height };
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
              maxWidth: maxContentWidth,
              width: '100%',
              alignSelf: 'center',
            },
          ]}
        >
          <View style={styles.topBar}>
            <Text style={[styles.title, { color: theme.textPrimary }]}>
              Bản đồ làng nghề
            </Text>
            <ApexIcon
              name="mapPin"
              size={22}
              variant="filled"
              color={theme.accent}
            />
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterRow}
            style={{ flexGrow: 0 }}
          >
            {REGIONS.map((r) => (
              <FilterChip
                key={r}
                label={r}
                active={region === r}
                onPress={() => handleSelectRegion(r)}
              />
            ))}
          </ScrollView>

          <StateContainer
            uiState={mapLoading ? 'loading' : mapError ? 'error' : 'loaded'}
            onRetry={() => setMapError(null)}
          >
            <View
              style={styles.mapCanvas}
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
                    source={VIETNAM_MAP_IMG}
                    style={styles.mapImg}
                    resizeMode="cover"
                  />
                </Pressable>

                {visibleVillages.map((v) => {
                  const active = selectedVillage?.id === v.id;
                  return (
                    <Animated.View
                      key={v.id}
                      style={[
                        styles.pinWrap,
                        {
                          left: `${v.map_pos.x}%`,
                          top: `${v.map_pos.y}%`,
                          zIndex: active ? 20 : 2,
                          transform: [{ scale: markerCounterScale }],
                        },
                      ]}
                    >
                      <Pressable
                        onPress={() => setSelectedId(v.id)}
                        hitSlop={8}
                        style={{ alignItems: 'center' }}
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
                              borderColor: active
                                ? colors.brand.gold
                                : colors.surface.white,
                              transform: [{ scale: active ? 1.22 : 1 }],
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
                              {v.name
                                .replace(/^Làng\s+/i, '')
                                .replace(/^./, (c) => c.toUpperCase())}
                            </Text>
                          </View>
                        )}
                      </Pressable>
                    </Animated.View>
                  );
                })}
              </Animated.View>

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
                  Không tìm thấy làng nghề phù hợp tại {region}.
                </Text>
                <Pressable onPress={() => handleSelectRegion('Tất cả')}>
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
                  styles.previewCard,
                  SOFT_SHADOW,
                  {
                    backgroundColor: theme.surfaceCard,
                    borderColor: theme.border,
                  },
                ]}
              >
                <Image
                  source={{ uri: selectedVillage.hero_image }}
                  style={styles.previewImg}
                />
                <View style={styles.previewBody}>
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
                    <View style={styles.previewIconsRow}>
                      <TactilePressable
                        onPress={() => toggleSaveVillage(selectedVillage.id)}
                        hitSlop={8}
                        scaleTo={0.86}
                      >
                        <ApexIcon
                          name="heart"
                          size={19}
                          variant={isSaved ? 'filled' : 'outline'}
                          color={
                            isSaved
                              ? colors.semantic.error
                              : theme.accent
                          }
                        />
                      </TactilePressable>
                      <Pressable
                        onPress={() => setSelectedId(null)}
                        hitSlop={8}
                        accessibilityLabel="Đóng thẻ thông tin"
                      >
                        <Ionicons
                          name="close"
                          size={18}
                          color={theme.textSecondary}
                        />
                      </Pressable>
                    </View>
                  </View>

                  <Text
                    numberOfLines={1}
                    style={[
                      styles.previewLocation,
                      { color: theme.accent },
                    ]}
                  >
                    {selectedVillage.region} · {selectedVillage.district},{' '}
                    {selectedVillage.province}
                  </Text>
                  <Text
                    numberOfLines={1}
                    style={[
                      styles.previewSub,
                      { color: theme.textSecondary },
                    ]}
                  >
                    {formatCostAndDuration(selectedVillage)}
                  </Text>

                  <View style={styles.drawerActions}>
                    <GoldPillButton
                      label="Chỉ đường"
                      iconLeft="navigate-outline"
                      onPress={() => void handleOpenDirections(selectedVillage)}
                      style={styles.directionsBtn}
                    />
                    <PrimaryButton
                      label="Xem chi tiết"
                      iconRight="arrow-forward"
                      onPress={() =>
                        router.push(`/villages/${selectedVillage.slug}`)
                      }
                      style={styles.detailBtn}
                    />
                  </View>
                </View>
              </View>
            ) : (
              <View style={[styles.hintDrawer, SOFT_SHADOW]}>
                <ApexIcon
                  name="mapPin"
                  size={16}
                  variant="filled"
                  color={colors.brand.jadeGreen}
                />
                <Text style={styles.hintText}>
                  Dùng 2 ngón tay để phóng to/thu nhỏ hoặc chạm điểm đánh dấu để xem thông tin.
                </Text>
              </View>
            )}
          </StateContainer>
        </View>
      </SafeAreaView>
    </HeritageMobileCanvas>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, zIndex: 2 },
  container: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 24,
    gap: 12,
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
  filterRow: { gap: 8, paddingVertical: 2 },
  mapCanvas: {
    flex: 1,
    minHeight: 280,
    borderRadius: 24,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: colors.surface.cream,
  },
  mapViewport: {
    flex: 1,
    position: 'relative',
  },
  mapBackdropTap: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  mapImg: {
    width: '100%',
    height: '100%',
  },
  pinWrap: {
    position: 'absolute',
    alignItems: 'center',
    marginLeft: -18,
    marginTop: -18,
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
    marginTop: 3,
    backgroundColor: colors.surface.white,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 8,
  },
  pinLabel: {
    fontSize: 10.5,
    fontWeight: '700',
    color: colors.brand.deepGreen,
  },
  zoomControls: {
    position: 'absolute',
    right: 12,
    top: 12,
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
  previewCard: {
    flexDirection: 'row',
    backgroundColor: colors.surface.white,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    padding: 12,
    gap: 12,
    alignItems: 'center',
    marginBottom: 42,
  },
  previewImg: {
    width: 88,
    height: 92,
    borderRadius: radii.md,
    backgroundColor: colors.surface.parchment,
  },
  previewBody: { flex: 1 },
  previewTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 6,
  },
  previewIconsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  previewTitle: {
    flex: 1,
    fontSize: 15.5,
    fontWeight: '700',
    color: colors.brand.deepGreen,
    fontFamily: SERIF_FONT,
  },
  previewLocation: {
    fontSize: 12.5,
    fontWeight: '600',
    color: colors.brand.jadeGreen,
    marginTop: 2,
  },
  previewSub: {
    fontSize: 12,
    color: colors.text.secondary,
    marginTop: 2,
  },
  drawerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 8,
  },
  directionsBtn: {
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  detailBtn: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  emptyRegion: {
    backgroundColor: colors.surface.white,
    borderRadius: 18,
    padding: 16,
    alignItems: 'center',
    gap: 6,
    marginBottom: 42,
  },
  clearFilterLink: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.brand.jadeGreen,
  },
  hintDrawer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.surface.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    padding: 12,
    marginBottom: 42,
  },
  hintText: {
    flex: 1,
    fontSize: 12.5,
    color: colors.text.secondary,
  },
});
