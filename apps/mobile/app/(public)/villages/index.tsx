import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  colors,
  matchesVietnameseQuery,
  type CraftCategory,
  type Region,
} from '@apex/shared';
import {
  ApexHeader,
  CraftVillageCard,
  FilterChip,
  HeritageScreen,
  SearchBar,
} from '@/components/ui';
import { useMobileStore } from '@/services/MobileStoreContext';
import { safeBack } from '@/utils/navigation';

const CATEGORIES: Array<'Tất cả' | CraftCategory> = [
  'Tất cả',
  'Gốm',
  'Mộc',
  'Dệt',
  'Tranh',
  'Đá',
];

const REGIONS: Array<'Tất cả' | Region> = [
  'Tất cả',
  'Miền Bắc',
  'Miền Trung',
  'Miền Nam',
];

export default function VillagesDirectoryScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ category?: string; region?: string }>();
  const { villages, user, uiState, setUiState, toggleSaveVillage } =
    useMobileStore();

  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>(
    params.category || 'Tất cả'
  );
  const [selectedRegion, setSelectedRegion] = useState<string>(
    params.region || 'Tất cả'
  );

  const filtered = useMemo(() => {
    return villages.filter((v) => {
      if (selectedCategory !== 'Tất cả' && v.category !== selectedCategory) {
        return false;
      }
      if (selectedRegion !== 'Tất cả' && v.region !== selectedRegion) {
        return false;
      }
      if (query.trim()) {
        return matchesVietnameseQuery(
          query,
          `${v.name} ${v.province} ${v.district} ${v.category} ${v.short_description}`
        );
      }
      return true;
    });
  }, [villages, selectedCategory, selectedRegion, query]);

  const effectiveUiState =
    uiState === 'loaded' && filtered.length === 0 ? 'empty' : uiState;

  return (
    <HeritageScreen
      showTopClouds
      uiState={effectiveUiState}
      emptyTitle="Không tìm thấy làng nghề phù hợp"
      emptyDescription="Hãy thử xóa bộ lọc vùng miền / loại nghề hoặc tìm kiếm bằng từ khóa khác."
      onRetry={() => {
        setQuery('');
        setSelectedCategory('Tất cả');
        setSelectedRegion('Tất cả');
        setUiState('loaded');
      }}
    >
      <ApexHeader title="Danh mục làng nghề" onBack={() => safeBack(router)} />

      <SearchBar
        value={query}
        onChangeText={setQuery}
        placeholder="Tìm theo tên làng, tỉnh thành..."
        style={{ marginBottom: 14 }}
      />

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipRow}
      >
        {CATEGORIES.map((cat) => (
          <FilterChip
            key={cat}
            label={cat}
            active={selectedCategory === cat}
            onPress={() => setSelectedCategory(cat)}
          />
        ))}
      </ScrollView>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={[styles.chipRow, { marginBottom: 16 }]}
      >
        {REGIONS.map((reg) => (
          <FilterChip
            key={reg}
            label={reg}
            active={selectedRegion === reg}
            onPress={() => setSelectedRegion(reg)}
          />
        ))}
      </ScrollView>

      <Text style={styles.resultCount}>
        Hiển thị {filtered.length} làng nghề di sản
      </Text>

      <View style={styles.grid}>
        {filtered.map((village) => (
          <View key={village.id} style={styles.gridItem}>
            <CraftVillageCard
              village={village}
              isSaved={user.saved_village_ids.includes(village.id)}
              onToggleSave={() => toggleSaveVillage(village.id)}
              onPress={() => router.push(`/villages/${village.slug}`)}
            />
          </View>
        ))}
      </View>
    </HeritageScreen>
  );
}

const styles = StyleSheet.create({
  chipRow: {
    flexDirection: 'row',
    gap: 8,
    paddingVertical: 4,
    marginBottom: 8,
  },
  resultCount: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.text.secondary,
    marginBottom: 12,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  gridItem: {
    width: '48%',
  },
});
