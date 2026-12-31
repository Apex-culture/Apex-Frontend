import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Image,
  Linking,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  colors,
  matchesVietnameseQuery,
  radii,
  type CraftCategory,
  type Region,
  type Village,
} from '@apex/shared';
import {
  ApexIcon,
  BookmarkPopButton,
  HeritageMobileCanvas,
  SERIF_FONT,
  SOFT_SHADOW,
  SearchBar,
  StateContainer,
  TactilePressable,
  useResponsive,
} from '@/components/ui';
import {
  RealCraftMap,
  type RealCraftMapHandle,
  type RealMapVillagePin,
} from '@/components/map/RealCraftMap';
import { normalizeProvinceName } from '@/constants/heritageAssets';
import { PROVINCE_CENTERS } from '@/constants/provinceCenters';
import { useMobileStore } from '@/services/MobileStoreContext';
import {
  FALLBACK_FEED_POSTS,
  PostService,
  type PostFeedItemDto,
} from '@/services/api/post.service';
import { VillageService } from '@/services/api/village.service';
import { useAppTheme } from '@/theme/useAppTheme';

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

const ALL_PROVINCES_BY_REGION: Record<Region, string[]> = {
  'Miền Bắc': [
    'Bắc Giang',
    'Bắc Kạn',
    'Bắc Ninh',
    'Cao Bằng',
    'Điện Biên',
    'Hà Giang',
    'Hà Nam',
    'Hà Nội',
    'Hải Dương',
    'Hải Phòng',
    'Hòa Bình',
    'Hưng Yên',
    'Lai Châu',
    'Lạng Sơn',
    'Lào Cai',
    'Nam Định',
    'Ninh Bình',
    'Phú Thọ',
    'Quảng Ninh',
    'Sơn La',
    'Thái Bình',
    'Thái Nguyên',
    'Tuyên Quang',
    'Vĩnh Phúc',
    'Yên Bái',
  ],
  'Miền Trung': [
    'Bình Định',
    'Bình Thuận',
    'Đà Nẵng',
    'Đắk Lắk',
    'Đắk Nông',
    'Gia Lai',
    'Hà Tĩnh',
    'Khánh Hòa',
    'Kon Tum',
    'Lâm Đồng',
    'Nghệ An',
    'Ninh Thuận',
    'Phú Yên',
    'Quảng Bình',
    'Quảng Nam',
    'Quảng Ngãi',
    'Quảng Trị',
    'Thanh Hóa',
    'Thừa Thiên Huế',
  ],
  'Miền Nam': [
    'An Giang',
    'Bà Rịa - Vũng Tàu',
    'Bạc Liêu',
    'Bến Tre',
    'Bình Dương',
    'Bình Phước',
    'Cà Mau',
    'Cần Thơ',
    'Đồng Nai',
    'Đồng Tháp',
    'Hậu Giang',
    'Kiên Giang',
    'Long An',
    'Sóc Trăng',
    'Tây Ninh',
    'Tiền Giang',
    'TP. Hồ Chí Minh',
    'Trà Vinh',
    'Vĩnh Long',
  ],
};

function parseLocationHierarchy(v: Village) {
  const parts = (v.district || '')
    .split(',')
    .map((p) => p.trim())
    .filter(Boolean);

  let hamlet: string | null = null;
  let ward: string | null = null;
  let district: string | null = null;

  for (const part of parts) {
    const lower = part.toLowerCase();
    if (
      lower.startsWith('thôn') ||
      lower.startsWith('làng') ||
      lower.startsWith('xóm') ||
      lower.startsWith('tổ') ||
      lower.startsWith('ấp') ||
      lower.startsWith('bản')
    ) {
      hamlet = part;
    } else if (
      lower.startsWith('xã') ||
      lower.startsWith('phường') ||
      lower.startsWith('thị trấn')
    ) {
      ward = part;
    } else if (
      lower.startsWith('huyện') ||
      lower.startsWith('quận') ||
      lower.startsWith('thị xã') ||
      lower.startsWith('thành phố') ||
      lower.startsWith('tp.')
    ) {
      district = part;
    }
  }

  return {
    region: v.region,
    province: v.province,
    district,
    ward,
    hamlet,
    fullAddress: [hamlet, ward, district, v.province]
      .filter(Boolean)
      .join(' · ') || `${v.district ? `${v.district}, ` : ''}${v.province}`,
  };
}

export default function HeritageMapScreen() {
  const router = useRouter();
  const { villages: storeVillages, user, toggleSaveVillage } = useMobileStore();
  const theme = useAppTheme();
  const [apiVillages, setApiVillages] = useState<Village[] | null>(null);
  const [feedPosts, setFeedPosts] = useState<PostFeedItemDto[]>(
    FALLBACK_FEED_POSTS
  );
  const [mapLoading, setMapLoading] = useState(false);
  const [mapError, setMapError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [region, setRegion] = useState<'Tất cả' | Region>('Tất cả');
  const [craftCategory, setCraftCategory] = useState<'Tất cả' | CraftCategory>(
    'Tất cả'
  );
  const [selectedProvince, setSelectedProvince] = useState<string | null>(null);
  const [provinceMenuOpen, setProvinceMenuOpen] = useState(false);
  const [lockBounds, setLockBounds] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const { screenPadding, maxContentWidth } = useResponsive();
  const { height: windowHeight } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const bottomSafePadding = Math.max(insets.bottom, 12) + 74;
  const responsiveMapMinHeight = Math.max(
    180,
    Math.min(340, Math.round(windowHeight * 0.34))
  );

  const realMapRef = useRef<RealCraftMapHandle | null>(null);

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
            prev && list.some((v) => v.id === prev) ? prev : null
          );
        }
      } catch {
        // Graceful fallback to shared villages store when offline
      } finally {
        if (active) setMapLoading(false);
      }
    }
    void loadVillages();
    void PostService.getFeed({ limit: 50 })
      .then((res) => {
        if (active && Array.isArray(res.items) && res.items.length > 0) {
          setFeedPosts(res.items);
        }
      })
      .catch(() => {
        // Keep FALLBACK_FEED_POSTS when offline
      });
    return () => {
      active = false;
    };
  }, []);

  const villageSocialStats = useMemo(() => {
    const stats: Record<string, { count: number; initials: string[] }> = {};
    for (const post of feedPosts) {
      const slug = post.village?.slug;
      if (!slug) continue;
      if (!stats[slug]) {
        stats[slug] = { count: 0, initials: [] };
      }
      stats[slug].count += 1;
      const initial = (post.author?.fullName?.trim().slice(0, 1) || 'A').toUpperCase();
      if (stats[slug].initials.length < 3) {
        stats[slug].initials.push(initial);
      }
    }
    return stats;
  }, [feedPosts]);

  const allVillages =
    apiVillages && apiVillages.length > 0 ? apiVillages : storeVillages;

  const regionVillages = useMemo(
    () =>
      allVillages.filter((v) => {
        const matchRegion = region === 'Tất cả' || v.region === region;
        const matchCraft =
          craftCategory === 'Tất cả' || v.category === craftCategory;
        return matchRegion && matchCraft;
      }),
    [allVillages, region, craftCategory]
  );

  const getFixedProvincesForRegion = (targetRegion: string): string[] => {
    if (targetRegion === 'Tất cả') return [];
    const baseList = ALL_PROVINCES_BY_REGION[targetRegion as Region] ?? [];
    const seen = new Map<string, string>();
    for (const p of baseList) {
      seen.set(normalizeProvinceName(p).toLowerCase(), p);
    }
    for (const v of allVillages) {
      if (v.region !== targetRegion) continue;
      const norm = normalizeProvinceName(v.province);
      if (norm && !seen.has(norm.toLowerCase())) {
        seen.set(norm.toLowerCase(), norm);
      }
    }
    return Array.from(seen.values()).sort((a, b) => a.localeCompare(b, 'vi'));
  };

  const availableProvinces = useMemo(
    () => getFixedProvincesForRegion(region),
    [allVillages, region]
  );

  const visibleVillages = useMemo(() => {
    const byProvince = selectedProvince
      ? regionVillages.filter(
          (v) =>
            normalizeProvinceName(v.province).toLowerCase() ===
            normalizeProvinceName(selectedProvince).toLowerCase()
        )
      : regionVillages;

    if (!searchQuery.trim()) return byProvince;
    return byProvince.filter((v) =>
      matchesVietnameseQuery(
        searchQuery,
        v.name,
        v.province,
        v.district,
        v.category,
        v.short_description
      )
    );
  }, [regionVillages, selectedProvince, searchQuery]);

  const selectedVillage =
    visibleVillages.find((v) => v.id === selectedId) ?? null;

  const isSaved = selectedVillage
    ? user.saved_village_ids.includes(selectedVillage.id)
    : false;

  const activeMapLabel = selectedProvince
    ? selectedProvince
    : region !== 'Tất cả'
      ? region
      : 'Việt Nam';

  const effectiveLockBounds =
    (region !== 'Tất cả' && selectedProvince === null) ||
    (lockBounds && (selectedProvince !== null || region !== 'Tất cả'));

  const mapDisplayVillages = useMemo(() => {
    if (lockBounds && selectedProvince !== null) return visibleVillages;
    if (region !== 'Tất cả') {
      if (!searchQuery.trim()) return regionVillages;
      return regionVillages.filter((v) =>
        matchesVietnameseQuery(
          searchQuery,
          v.name,
          v.province,
          v.district,
          v.category,
          v.short_description
        )
      );
    }
    if (!searchQuery.trim()) return regionVillages;
    return regionVillages.filter((v) =>
      matchesVietnameseQuery(
        searchQuery,
        v.name,
        v.province,
        v.district,
        v.category,
        v.short_description
      )
    );
  }, [lockBounds, selectedProvince, visibleVillages, region, regionVillages, searchQuery]);

  const provinceFocusCenter = useMemo<[number, number] | null>(() => {
    if (!selectedProvince) return null;
    if (visibleVillages.length > 0) return null;
    return (
      PROVINCE_CENTERS[selectedProvince] ??
      PROVINCE_CENTERS[normalizeProvinceName(selectedProvince)] ??
      null
    );
  }, [selectedProvince, visibleVillages.length]);

  const focusPoints = useMemo<Array<[number, number]>>(() => {
    if (!selectedProvince) return [];
    return visibleVillages
      .map((v) => [Number(v.lat), Number(v.lng)] as [number, number])
      .filter(([lat, lng]) => Number.isFinite(lat) && Number.isFinite(lng));
  }, [selectedProvince, visibleVillages]);

  const realMapPins = useMemo<RealMapVillagePin[]>(
    () =>
      mapDisplayVillages
        .map((v) => ({
          village: v,
          lat: Number(v.lat),
          lng: Number(v.lng),
        }))
        .filter(({ lat, lng }) => Number.isFinite(lat) && Number.isFinite(lng))
        .map(({ village: v, lat, lng }) => ({
          id: v.id,
          slug: v.slug,
          name: v.name,
          category: v.category,
          province: v.province,
          district: v.district,
          region: v.region,
          lat,
          lng,
          heroImage: v.hero_image,
          isVerified: v.featured,
          postCount: villageSocialStats[v.slug]?.count ?? 0,
        })),
    [mapDisplayVillages, villageSocialStats]
  );

  const selectedLocation = useMemo(
    () => (selectedVillage ? parseLocationHierarchy(selectedVillage) : null),
    [selectedVillage]
  );

  const handleSelectRegion = (nextRegion: 'Tất cả' | Region) => {
    setRegion(nextRegion);
    setSelectedProvince(null);
    setProvinceMenuOpen(false);
    if (nextRegion === 'Tất cả') setLockBounds(false);
    setSelectedId(null);
  };

  const handleSelectProvince = (province: string | null) => {
    if (province && region === 'Tất cả') {
      const matched = allVillages.find(
        (v) =>
          normalizeProvinceName(v.province).toLowerCase() ===
          normalizeProvinceName(province).toLowerCase()
      );
      if (matched) setRegion(matched.region);
    }
    setSelectedProvince(province);
    setProvinceMenuOpen(false);
    setSelectedId(null);
  };

  const handleResetAllFilters = () => {
    setRegion('Tất cả');
    setCraftCategory('Tất cả');
    setSelectedProvince(null);
    setSearchQuery('');
    setProvinceMenuOpen(false);
    setLockBounds(false);
    setSelectedId(null);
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
              paddingBottom: bottomSafePadding,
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
                    borderColor: selectedProvince ? theme.accent : theme.border,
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
                  style={{ maxHeight: 280 }}
                  showsVerticalScrollIndicator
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

          <SearchBar
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Tìm làng nghề..."
          />

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.regionChipRow}
            style={styles.regionChipScroll}
          >
            {REGIONS.map((item) => {
              const active = region === item;
              return (
                <Pressable
                  key={item}
                  onPress={() => handleSelectRegion(item)}
                  style={[
                    styles.regionChip,
                    SOFT_SHADOW,
                    {
                      backgroundColor: active
                        ? colors.brand.jadeGreen
                        : theme.surfaceCard,
                      borderColor: active
                        ? colors.brand.jadeGreen
                        : theme.border,
                    },
                  ]}
                >
                  {active && <View style={styles.regionChipDot} />}
                  <Text
                    style={[
                      styles.regionChipText,
                      {
                        color: active
                          ? colors.surface.white
                          : theme.textPrimary,
                      },
                    ]}
                  >
                    {item}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          <View style={styles.mapBody}>
            <StateContainer
              uiState={mapLoading ? 'loading' : mapError ? 'error' : 'loaded'}
              onRetry={() => setMapError(null)}
            >
              <View style={styles.mapInnerColumn}>
            <View
              style={[
                styles.mapCanvas,
                {
                  borderColor: theme.border,
                  minHeight: responsiveMapMinHeight,
                },
              ]}
            >
              <RealCraftMap
                ref={realMapRef}
                villages={realMapPins}
                selectedId={selectedVillage?.id ?? null}
                region={region}
                selectedProvince={selectedProvince}
                focusCenter={provinceFocusCenter}
                focusPoints={focusPoints}
                isDark={theme.isDark}
                lockBounds={effectiveLockBounds}
                onSelectVillage={(id) => {
                  setSelectedId(id);
                  realMapRef.current?.focusVillage(id);
                }}
              />

              {/* Floating Scope Badge & Region Color Legend */}
              <View pointerEvents="box-none" style={styles.mapScopeOverlay}>
                <View style={[styles.scopeBadge, SOFT_SHADOW]}>
                  <Text style={styles.scopeBadgeText} numberOfLines={1}>
                    {activeMapLabel}
                  </Text>
                </View>
                <View style={[styles.legendBadge, SOFT_SHADOW]}>
                  <View style={[styles.legendDot, { backgroundColor: '#17634B' }]} />
                  <Text style={styles.legendText}>Bắc</Text>
                  <View style={[styles.legendDot, { backgroundColor: '#D97706' }]} />
                  <Text style={styles.legendText}>Trung</Text>
                  <View style={[styles.legendDot, { backgroundColor: '#2563EB' }]} />
                  <Text style={styles.legendText}>Nam</Text>
                </View>
                {(selectedProvince !== null || region !== 'Tất cả') && (
                  <>
                    {selectedProvince !== null && (
                      <Pressable
                        onPress={() => setLockBounds((v) => !v)}
                        style={[
                          styles.lockScopeBtn,
                          SOFT_SHADOW,
                          lockBounds && styles.lockScopeBtnActive,
                        ]}
                        accessibilityLabel={
                          lockBounds ? 'Mở khóa vùng bản đồ' : 'Khóa vùng bản đồ'
                        }
                      >
                        <Ionicons
                          name={lockBounds ? 'lock-closed' : 'lock-open-outline'}
                          size={12}
                          color={
                            lockBounds ? colors.surface.white : colors.brand.deepGreen
                          }
                        />
                        <Text
                          style={[
                            styles.lockScopeText,
                            lockBounds && { color: colors.surface.white },
                          ]}
                        >
                          {lockBounds ? 'Đã khóa tỉnh' : 'Khóa tỉnh'}
                        </Text>
                      </Pressable>
                    )}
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
                  </>
                )}
              </View>

              {/* Smooth Zoom & Reset Controls */}
              <View style={styles.zoomControls}>
                <Pressable
                  onPress={() => realMapRef.current?.zoomIn()}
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
                  onPress={() => realMapRef.current?.zoomOut()}
                  style={[styles.zoomBtn, SOFT_SHADOW]}
                  accessibilityLabel="Thu nhỏ bản đồ"
                >
                  <Ionicons
                    name="remove"
                    size={18}
                    color={colors.brand.deepGreen}
                  />
                </Pressable>
                <Pressable
                  onPress={() => realMapRef.current?.resetView()}
                  style={[styles.zoomBtn, SOFT_SHADOW]}
                  accessibilityLabel="Căn giữa bản đồ"
                >
                  <Ionicons
                    name="locate-outline"
                    size={16}
                    color={colors.brand.jadeGreen}
                  />
                </Pressable>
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
                        {selectedLocation?.fullAddress} ·{' '}
                        {formatCostAndDuration(selectedVillage)}
                      </Text>
                    </View>

                    {Number.isFinite(selectedVillage.lat) &&
                      Number.isFinite(selectedVillage.lng) && (
                        <Text
                          numberOfLines={1}
                          style={[
                            styles.coordText,
                            { color: theme.textSecondary },
                          ]}
                        >
                          GPS: {selectedVillage.lat.toFixed(4)},{' '}
                          {selectedVillage.lng.toFixed(4)} ·{' '}
                          {selectedLocation?.region}
                        </Text>
                      )}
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
              </View>
            </StateContainer>
          </View>
        </View>
      </SafeAreaView>
    </HeritageMobileCanvas>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, zIndex: 2 },
  container: {
    flex: 1,
    paddingTop: 10,
    gap: 8,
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
  regionChipScroll: {
    flexGrow: 0,
  },
  regionChipRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 2,
  },
  regionChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radii.pill,
    borderWidth: 1,
  },
  regionChipDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.brand.gold,
  },
  regionChipText: {
    fontSize: 13.5,
    fontWeight: '700',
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
  legendBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(255, 253, 245, 0.94)',
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.border.subtle,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  legendText: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.brand.deepGreen,
    marginRight: 2,
  },
  backScopeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.brand.deepGreen,
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: radii.pill,
  },
  backScopeText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: colors.surface.white,
  },
  lockScopeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255, 253, 245, 0.94)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.border.subtle,
  },
  lockScopeBtnActive: {
    backgroundColor: colors.brand.jadeGreen,
    borderColor: colors.brand.jadeGreen,
  },
  lockScopeText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.brand.deepGreen,
  },
  mapBody: {
    flex: 1,
    minHeight: 0,
  },
  mapInnerColumn: {
    flex: 1,
    minHeight: 0,
    gap: 8,
  },
  mapCanvas: {
    flex: 1,
    minHeight: 180,
    borderRadius: radii.xl,
    overflow: 'hidden',
    borderWidth: 1,
    backgroundColor: '#F4EFE0',
    position: 'relative',
  },
  coordText: {
    fontSize: 11,
    fontWeight: '500',
    opacity: 0.85,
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
    padding: 10,
    gap: 8,
  },
  socialCardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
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
