import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Dimensions,
  FlatList,
  Image,
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, radii, type Village } from '@apex/shared';
import { HeritageMapView } from '@/components/map/HeritageMapView';
import {
  normalizeRegionKey,
  type HeritageMapViewHandle,
  type MapFilterRegion,
} from '@/components/map/mapTypes';
import {
  HeritageMobileCanvas,
  SERIF_FONT,
  SOFT_SHADOW,
} from '@/components/ui/HeritageDecorations';
import {
  FilterChip,
  PrimaryButton,
  StateContainer,
} from '@/components/ui/Primitives';
import { useMobileStore } from '@/services/MobileStoreContext';

const REGIONS: MapFilterRegion[] = [
  'Tất cả',
  'Miền Bắc',
  'Miền Trung',
  'Miền Nam',
];

const CARD_SPACING = 12;
const INITIAL_CANVAS_WIDTH = Math.min(
  Dimensions.get('window').width - 32,
  378
);

export default function HeritageMapScreen() {
  const router = useRouter();
  const mapRef = useRef<HeritageMapViewHandle | null>(null);
  const flatListRef = useRef<FlatList<Village> | null>(null);

  const {
    villages,
    user,
    toggleSaveVillage,
    uiState,
    errorMessage,
    refreshPublicData,
  } = useMobileStore();

  const [region, setRegion] = useState<MapFilterRegion>('Tất cả');
  const [selectedId, setSelectedId] = useState<string | null>(
    villages[0]?.id ?? null
  );
  const [canvasWidth, setCanvasWidth] = useState<number>(INITIAL_CANVAS_WIDTH);

  const cardWidth = Math.max(220, Math.round(canvasWidth * 0.85));
  const itemStride = cardWidth + CARD_SPACING;

  const visibleVillages = useMemo(
    () =>
      villages.filter(
        (v) =>
          region === 'Tất cả' ||
          normalizeRegionKey(v.region, v.lat) === normalizeRegionKey(region)
      ),
    [villages, region]
  );

  useEffect(() => {
    if (visibleVillages.length === 0) {
      setSelectedId(null);
      return;
    }
    if (!selectedId || !visibleVillages.some((v) => v.id === selectedId)) {
      setSelectedId(visibleVillages[0].id);
    }
  }, [visibleVillages, selectedId]);

  const selectedVillage =
    visibleVillages.find((v) => v.id === selectedId) ?? visibleVillages[0];

  const handleCanvasLayout = (e: LayoutChangeEvent) => {
    const w = e.nativeEvent.layout.width;
    if (w > 0 && Math.abs(w - canvasWidth) > 2) {
      setCanvasWidth(w);
    }
  };

  const resetCarouselToStart = useCallback(() => {
    flatListRef.current?.scrollToOffset({ offset: 0, animated: false });
  }, []);

  const handleSelectRegion = (nextRegion: MapFilterRegion) => {
    setRegion(nextRegion);
    const nextList = villages.filter(
      (v) =>
        nextRegion === 'Tất cả' ||
        normalizeRegionKey(v.region, v.lat) === normalizeRegionKey(nextRegion)
    );
    setSelectedId(nextList[0]?.id ?? null);
    resetCarouselToStart();
    mapRef.current?.focusRegion(nextRegion);
  };

  const handleResetOverview = () => {
    handleSelectRegion('Tất cả');
  };

  // Chiều 2: Bấm ghim trên bản đồ -> cuộn thanh thẻ dưới cùng tới đúng làng nghề
  const handleSelectVillageFromMap = (village: Village) => {
    setSelectedId(village.id);
    mapRef.current?.focusVillage(village);
    const idx = visibleVillages.findIndex((v) => v.id === village.id);
    if (idx >= 0) {
      flatListRef.current?.scrollToIndex({
        index: idx,
        animated: true,
        viewPosition: 0.5,
      });
    }
  };

  // Chiều 1: Vuốt thanh thẻ dưới cùng -> bản đồ tự nhảy & zoom tới ghim tương ứng
  const handleCarouselMomentumEnd = (
    e: NativeSyntheticEvent<NativeScrollEvent>
  ) => {
    if (visibleVillages.length === 0) return;
    const offsetX = e.nativeEvent.contentOffset.x;
    const rawIdx = Math.round(offsetX / itemStride);
    const idx = Math.max(0, Math.min(visibleVillages.length - 1, rawIdx));
    const targetVillage = visibleVillages[idx];
    if (targetVillage && targetVillage.id !== selectedId) {
      setSelectedId(targetVillage.id);
      mapRef.current?.focusVillage(targetVillage);
    }
  };

  const getItemLayout = useCallback(
    (_: ArrayLike<Village> | null | undefined, index: number) => ({
      length: itemStride,
      offset: itemStride * index,
      index,
    }),
    [itemStride]
  );

  const renderVillageCard = ({ item }: { item: Village }) => {
    const isSaved = user.saved_village_ids.includes(item.id);
    const isSelected = selectedVillage?.id === item.id;

    return (
      <Pressable
        onPress={() => handleSelectVillageFromMap(item)}
        style={[
          styles.carouselCard,
          SOFT_SHADOW,
          { width: cardWidth },
          isSelected && styles.carouselCardActive,
        ]}
      >
        <Image source={{ uri: item.hero_image }} style={styles.previewImg} />
        <View style={styles.previewBody}>
          <View style={styles.previewTopRow}>
            <Text numberOfLines={1} style={styles.previewTitle}>
              {item.name}
            </Text>
            <Pressable
              onPress={() => void toggleSaveVillage(item.id)}
              hitSlop={8}
            >
              <Ionicons
                name={isSaved ? 'heart' : 'heart-outline'}
                size={20}
                color={
                  isSaved ? colors.semantic.error : colors.brand.jadeGreen
                }
              />
            </Pressable>
          </View>
          <Text numberOfLines={1} style={styles.previewSub}>
            {item.category} · {item.district}, {item.province}
          </Text>
          <PrimaryButton
            label="Xem chi tiết"
            iconRight="arrow-forward"
            onPress={() => router.push(`/villages/${item.slug}`)}
            style={{ paddingVertical: 8, marginTop: 8 }}
          />
        </View>
      </Pressable>
    );
  };

  return (
    <HeritageMobileCanvas showTopClouds={false} showBottomWaves>
      <SafeAreaView style={styles.safe}>
        <View style={styles.container}>
          <View style={styles.topBar}>
            <Text style={styles.title}>Bản đồ làng nghề</Text>
            <Pressable
              onPress={handleResetOverview}
              style={[styles.resetBtn, SOFT_SHADOW]}
            >
              <Ionicons
                name="scan-outline"
                size={16}
                color={colors.brand.jadeGreen}
              />
              <Text style={styles.resetText}>Toàn cảnh</Text>
            </Pressable>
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
            uiState={uiState}
            errorMessage={errorMessage}
            onRetry={() => void refreshPublicData()}
          >
            <View onLayout={handleCanvasLayout} style={styles.mapCanvas}>
              <HeritageMapView
                ref={mapRef}
                villages={visibleVillages}
                selectedVillageId={selectedVillage?.id ?? null}
                onSelectVillage={handleSelectVillageFromMap}
              />

              {visibleVillages.length > 0 ? (
                <View style={styles.carouselWrap}>
                  <FlatList
                    ref={flatListRef}
                    data={visibleVillages}
                    keyExtractor={(item) => item.id}
                    horizontal
                    pagingEnabled={false}
                    snapToInterval={itemStride}
                    decelerationRate="fast"
                    showsHorizontalScrollIndicator={false}
                    getItemLayout={getItemLayout}
                    onMomentumScrollEnd={handleCarouselMomentumEnd}
                    ItemSeparatorComponent={() => (
                      <View style={{ width: CARD_SPACING }} />
                    )}
                    contentContainerStyle={styles.carouselContent}
                    renderItem={renderVillageCard}
                  />
                </View>
              ) : (
                <View style={[styles.floatingEmptyCard, SOFT_SHADOW]}>
                  <Text style={styles.previewSub}>
                    Chưa có làng nghề tại {region}.
                  </Text>
                </View>
              )}
            </View>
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
    paddingBottom: 16,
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
  resetBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.surface.white,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.border.subtle,
  },
  resetText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.brand.jadeGreen,
  },
  filterRow: { gap: 8, paddingVertical: 2 },
  mapCanvas: {
    flex: 1,
    minHeight: 420,
    borderRadius: 24,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: colors.surface.cream,
  },
  carouselWrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 12,
  },
  carouselContent: {
    paddingHorizontal: 12,
  },
  carouselCard: {
    flexDirection: 'row',
    gap: 12,
    backgroundColor: colors.surface.white,
    borderRadius: 20,
    padding: 12,
    borderWidth: 1,
    borderColor: colors.border.subtle,
  },
  carouselCardActive: {
    borderColor: colors.brand.gold,
    borderWidth: 1.5,
  },
  floatingEmptyCard: {
    position: 'absolute',
    left: 12,
    right: 12,
    bottom: 12,
    padding: 16,
    backgroundColor: colors.surface.white,
    borderRadius: 18,
    alignItems: 'center',
  },
  previewImg: { width: 84, height: 90, borderRadius: 14 },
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
});
