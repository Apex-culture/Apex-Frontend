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
import {
  HERITAGE_ASSETS,
  PROVINCE_MAP_ASSETS,
  REGION_MAP_ASSETS,
} from '@/constants/heritageAssets';
import { useMobileStore } from '@/services/MobileStoreContext';
import { VillageService } from '@/services/api/village.service';
import { useAppTheme } from '@/theme/useAppTheme';

const REGIONS: Array<'Tất cả' | Region> = [
  'Tất cả',
  'Miền Bắc',
  'Miền Trung',
  'Miền Nam',
];

const PROVINCES_BY_REGION: Record<Region, string[]> = {
  'Miền Bắc': [
    'Hà Nội',
    'Bắc Ninh',
    'Hải Phòng',
    'Quảng Ninh',
    'Hải Dương',
    'Hưng Yên',
    'Hà Nam',
    'Nam Định',
    'Ninh Bình',
    'Thái Bình',
    'Vĩnh Phúc',
    'Phú Thọ',
    'Bắc Giang',
    'Thái Nguyên',
    'Lạng Sơn',
    'Cao Bằng',
    'Bắc Kạn',
    'Tuyên Quang',
    'Hà Giang',
    'Lào Cai',
    'Yên Bái',
    'Sơn La',
    'Điện Biên',
    'Lai Châu',
    'Hòa Bình',
  ],
  'Miền Trung': [
    'Đà Nẵng',
    'Quảng Nam',
    'Thừa Thiên Huế',
    'Thanh Hóa',
    'Nghệ An',
    'Hà Tĩnh',
    'Quảng Bình',
    'Quảng Trị',
    'Quảng Ngãi',
    'Bình Định',
    'Phú Yên',
    'Khánh Hòa',
    'Ninh Thuận',
    'Bình Thuận',
    'Kon Tum',
    'Gia Lai',
    'Đắk Lắk',
    'Đắk Nông',
    'Lâm Đồng',
  ],
  'Miền Nam': [
    'TP. Hồ Chí Minh',
    'Đồng Tháp',
    'Bến Tre',
    'An Giang',
    'Cần Thơ',
    'Bình Dương',
    'Đồng Nai',
    'Bà Rịa - Vũng Tàu',
    'Tây Ninh',
    'Bình Phước',
    'Long An',
    'Tiền Giang',
    'Vĩnh Long',
    'Trà Vinh',
    'Sóc Trăng',
    'Bạc Liêu',
    'Cà Mau',
    'Kiên Giang',
    'Hậu Giang',
  ],
};

type MapCoord = { x: number; y: number };

const REGION_PIN_POSITIONS: Record<string, MapCoord> = {
  'lang-gom-bat-trang': { x: 60, y: 45 },
  'gom-bat-trang': { x: 60, y: 45 },
  'lang-lua-van-phuc': { x: 54, y: 46 },
  'gom-dong-ho': { x: 67, y: 41 },
  'tranh-dong-ho': { x: 67, y: 41 },
  'chieu-cam-ne': { x: 52, y: 47 },
  'da-non-nuoc': { x: 58, y: 48 },
  'gom-thanh-ha': { x: 58, y: 53 },
  'lang-moc-kim-bong': { x: 62, y: 56 },
  'moc-kim-bong': { x: 62, y: 56 },
  'lang-chieu-dinh-yen': { x: 48, y: 54 },
  'chieu-dinh-yen': { x: 48, y: 54 },
};

const PROVINCE_PIN_POSITIONS: Record<string, MapCoord> = {
  'lang-gom-bat-trang': { x: 78, y: 50 },
  'gom-bat-trang': { x: 78, y: 50 },
  'lang-lua-van-phuc': { x: 50, y: 54 },
  'tranh-dong-ho': { x: 52, y: 57 },
  'lang-tranh-dong-ho': { x: 52, y: 57 },
  'chieu-cam-ne': { x: 54, y: 63 },
  'lang-chieu-cam-ne': { x: 54, y: 63 },
  'da-non-nuoc': { x: 71, y: 65 },
  'lang-da-non-nuoc': { x: 71, y: 65 },
  'gom-thanh-ha': { x: 56, y: 40 },
  'lang-gom-thanh-ha': { x: 56, y: 40 },
  'lang-moc-kim-bong': { x: 59, y: 44 },
  'moc-kim-bong': { x: 59, y: 44 },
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
  const theme = useAppTheme();
  const [apiVillages, setApiVillages] = useState<Village[] | null>(null);
  const [mapLoading, setMapLoading] = useState(false);
  const [mapError, setMapError] = useState<string | null>(null);
  const [region, setRegion] = useState<'Tất cả' | Region>('Tất cả');
  const [selectedProvince, setSelectedProvince] = useState<string | null>(null);
  const [provinceMenuOpen, setProvinceMenuOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(
    storeVillages[0]?.id ?? null
  );
  const [zoomScale, setZoomScale] = useState(1);
  const [mapDims, setMapDims] = useState({ width: 340, height: 320 });
  const { screenPadding, maxContentWidth } = useResponsive();

  const scaleAnim = useRef(new Animated.Value(1)).current;
  const panAnim = useRef(new Animated.ValueXY({ x: 0, y: 0 })).current;

  const mapSize = useRef({ width: 340, height: 320 });
  const currentPan = useRef({ x: 0, y: 0 });
  const currentScale = useRef(1);
  const lastTapRef = useRef(0);
  const gestureState = useRef({
    isPinching: false,
    startDistance: 0,
    startScale: 1,
    startPanX: 0,
    startPanY: 0,
    lastTouchCount: 0,
  });

  useEffect(() => {
    let active = true;
    async function loadVillages() {
      setMapLoading(true);
      setMapError(null);
      try {
        const list = await VillageService.getApprovedMapVillages();
        if (!active) return;
        if (list.length > 0) {
          setApiVillages(list);
          setSelectedId((prev) =>
            prev && list.some((v) => v.id === prev) ? prev : list[0].id
          );
        }
      } catch {
        // Graceful fallback to shared villages store when offline
      } finally {
        if (active) setMapLoading(false);
      }
    }
    void loadVillages();
    return () => {
      active = false;
    };
  }, []);

  const allVillages =
    apiVillages && apiVillages.length > 0 ? apiVillages : storeVillages;

  const regionVillages = useMemo(
    () => allVillages.filter((v) => region === 'Tất cả' || v.region === region),
    [allVillages, region]
  );

  const availableProvinces = useMemo(() => {
    if (region === 'Tất cả') return [];
    const baseList = PROVINCES_BY_REGION[region] ?? [];
    const dbProvinces = regionVillages
      .map((v) => v.province)
      .filter((p) => Boolean(p) && !baseList.includes(p));
    return [...baseList, ...dbProvinces];
  }, [region, regionVillages]);

  const visibleVillages = useMemo(
    () =>
      selectedProvince
        ? regionVillages.filter((v) => v.province === selectedProvince)
        : regionVillages,
    [regionVillages, selectedProvince]
  );

  const selectedVillage =
    visibleVillages.find((v) => v.id === selectedId) ?? null;

  const isSaved = selectedVillage
    ? user.saved_village_ids.includes(selectedVillage.id)
    : false;

  const activeMapSource =
    selectedProvince && PROVINCE_MAP_ASSETS[selectedProvince]
      ? PROVINCE_MAP_ASSETS[selectedProvince]
      : region !== 'Tất cả'
        ? REGION_MAP_ASSETS[region]
        : HERITAGE_ASSETS.vietnamMap;

  const activeMapLabel = selectedProvince
    ? selectedProvince
    : region !== 'Tất cả'
      ? region
      : 'Việt Nam';

  const getPinPosition = (v: Village): MapCoord => {
    if (
      selectedProvince &&
      PROVINCE_MAP_ASSETS[selectedProvince] &&
      PROVINCE_PIN_POSITIONS[v.slug]
    ) {
      return PROVINCE_PIN_POSITIONS[v.slug];
    }
    if (region !== 'Tất cả' && REGION_PIN_POSITIONS[v.slug]) {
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
      (v) => nextRegion === 'Tất cả' || v.region === nextRegion
    );
    setSelectedId(firstInRegion?.id ?? null);
  };

  const handleSelectProvince = (province: string | null) => {
    setSelectedProvince(province);
    setProvinceMenuOpen(false);
    applyViewport(1, 0, 0, true);
    const firstInProvince = regionVillages.find(
      (v) => !province || v.province === province
    );
    setSelectedId(firstInProvince?.id ?? null);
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
              maxWidth: maxContentWidth,
              width: '100%',
              alignSelf: 'center',
            },
          ]}
        >
          <View style={styles.topBar}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.title, { color: theme.textPrimary }]}>
                Bản đồ làng nghề
              </Text>
              <Text style={[styles.subTitle, { color: theme.textSecondary }]}>
                Khu vực: {activeMapLabel} · {visibleVillages.length} điểm di sản
              </Text>
            </View>
            {region !== 'Tất cả' && availableProvinces.length > 0 ? (
              <Pressable
                onPress={() => setProvinceMenuOpen((o) => !o)}
                style={[
                  styles.provinceDropdownBtn,
                  SOFT_SHADOW,
                  {
                    backgroundColor: theme.surfaceCard,
                    borderColor: theme.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.provinceDropdownText,
                    { color: theme.textPrimary },
                  ]}
                  numberOfLines={1}
                >
                  {selectedProvince ?? 'Chọn tỉnh'}
                </Text>
                <Ionicons
                  name={provinceMenuOpen ? 'chevron-up' : 'chevron-down'}
                  size={15}
                  color={theme.accent}
                />
              </Pressable>
            ) : (
              <ApexIcon
                name="mapPin"
                size={22}
                variant="filled"
                color={theme.accent}
              />
            )}
          </View>

          {provinceMenuOpen &&
            region !== 'Tất cả' &&
            availableProvinces.length > 0 && (
              <View
                style={[
                  styles.provinceMenu,
                  SOFT_SHADOW,
                  {
                    backgroundColor: theme.surfaceCard,
                    borderColor: theme.border,
                  },
                ]}
              >
                <ScrollView
                  showsVerticalScrollIndicator
                  style={styles.provinceMenuScroll}
                  nestedScrollEnabled
                >
                  <Pressable
                    onPress={() => handleSelectProvince(null)}
                    style={[
                      styles.provinceMenuItem,
                      { borderBottomColor: theme.border },
                    ]}
                  >
                    <Text
                      style={[
                        styles.provinceMenuItemText,
                        {
                          color: !selectedProvince
                            ? theme.accent
                            : theme.textPrimary,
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
                </ScrollView>
              </View>
            )}

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterRow}
            style={styles.filterScroll}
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
                              transform: [{ scale: active ? 1.15 : 1 }],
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
                            <Text style={styles.pinLabel} numberOfLines={1}>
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
                      style={[styles.previewTitle, { color: theme.textPrimary }]}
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
                          color={isSaved ? colors.semantic.error : theme.accent}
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
                    style={[styles.previewLocation, { color: theme.accent }]}
                  >
                    {selectedVillage.region} · {selectedVillage.district},{' '}
                    {selectedVillage.province}
                  </Text>
                  <Text
                    numberOfLines={1}
                    style={[styles.previewSub, { color: theme.textSecondary }]}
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
              <View
                style={[
                  styles.mapHintBox,
                  SOFT_SHADOW,
                  {
                    backgroundColor: theme.surfaceCard,
                    borderColor: theme.border,
                  },
                ]}
              >
                <Ionicons
                  name="location-outline"
                  size={16}
                  color={theme.accent}
                />
                <Text
                  style={[styles.mapHintText, { color: theme.textSecondary }]}
                >
                  Dùng 2 ngón tay để phóng to/thu nhỏ hoặc chạm điểm đánh dấu để
                  xem thông tin.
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
    paddingTop: 12,
    paddingBottom: 92,
    gap: 8,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    fontFamily: SERIF_FONT,
  },
  subTitle: {
    fontSize: 12,
    marginTop: 1,
  },
  provinceDropdownBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: radii.pill,
    borderWidth: 1,
    maxWidth: 145,
  },
  provinceDropdownText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  provinceMenu: {
    position: 'absolute',
    top: 60,
    right: 16,
    minWidth: 185,
    maxHeight: 260,
    borderRadius: radii.lg,
    borderWidth: 1,
    zIndex: 50,
    elevation: 16,
    overflow: 'hidden',
  },
  provinceMenuScroll: {
    maxHeight: 260,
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
    fontSize: 13.5,
    fontWeight: '600',
  },
  filterScroll: {
    flexGrow: 0,
    flexShrink: 0,
    minHeight: 40,
  },
  filterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 3,
  },
  mapCanvas: {
    flex: 1,
    minHeight: 280,
    borderRadius: radii.xl,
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
  pinWrap: {
    position: 'absolute',
    marginLeft: -18,
    marginTop: -18,
    alignItems: 'center',
  },
  pinHit: {
    alignItems: 'center',
  },
  pinCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pinLabelBox: {
    marginTop: 3,
    backgroundColor: colors.surface.white,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    maxWidth: 130,
  },
  pinLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.brand.deepGreen,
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
  previewCard: {
    flexDirection: 'row',
    borderRadius: radii.xl,
    borderWidth: 1,
    padding: 12,
    gap: 12,
    alignItems: 'center',
  },
  previewImg: {
    width: 82,
    height: 82,
    borderRadius: radii.lg,
    backgroundColor: colors.surface.parchment,
  },
  previewBody: {
    flex: 1,
    gap: 3,
  },
  previewTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  previewIconsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  previewTitle: {
    flex: 1,
    fontSize: 15,
    fontWeight: '700',
  },
  previewLocation: {
    fontSize: 12,
    fontWeight: '600',
  },
  previewSub: {
    fontSize: 12,
  },
  drawerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
  },
  directionsBtn: {
    paddingVertical: 7,
    paddingHorizontal: 12,
  },
  detailBtn: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  mapHintBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: radii.lg,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  mapHintText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 17,
  },
});
