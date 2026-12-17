import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { colors } from '@apex/shared';
import {
  ApexHeader,
  HeritagePillBadge,
  HeritageScreen,
  PrimaryButton,
  VillageListItem,
} from '@/components/ui';
import { useMobileStore } from '@/services/MobileStoreContext';
import { safeBack } from '@/utils/navigation';

export default function ExplorationHistoryScreen() {
  const router = useRouter();
  const { villages, user, uiState, setUiState } = useMobileStore();

  const visitedVillages = villages.filter((v) =>
    user.visited_village_ids.includes(v.id)
  );

  return (
    <HeritageScreen
      showTopClouds
      uiState={uiState}
      onRetry={() => setUiState('loaded')}
    >
      <ApexHeader title="Lịch sử khám phá" onBack={() => safeBack(router, '/(tabs)/profile')} />

      <HeritagePillBadge
        label={`Đã khám phá ${visitedVillages.length} làng nghề`}
        variant="jade"
        showStar={false}
        style={{ marginBottom: 14 }}
      />

      {visitedVillages.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyTitle}>Bạn chưa ghé thăm làng nghề nào</Text>
          <Text style={styles.emptyDesc}>
            Mở Bản đồ Di sản hoặc Danh mục làng nghề để bắt đầu hành trình tìm
            hiểu văn hóa thủ công Việt Nam.
          </Text>
          <PrimaryButton
            label="Mở bản đồ làng nghề"
            iconRight="arrow-forward"
            onPress={() => router.push('/(tabs)/map')}
            style={{ marginTop: 14 }}
          />
        </View>
      ) : (
        <View style={styles.list}>
          {visitedVillages.map((v) => (
            <VillageListItem
              key={v.id}
              title={v.name}
              subtitle={`${v.district}, ${v.province} • ${v.region}`}
              imageUrl={v.hero_image}
              onPress={() => router.push(`/villages/${v.slug}`)}
            />
          ))}
        </View>
      )}
    </HeritageScreen>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: 12,
  },
  emptyCard: {
    backgroundColor: colors.surface.white,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    padding: 24,
    alignItems: 'center',
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.brand.deepGreen,
    textAlign: 'center',
  },
  emptyDesc: {
    fontSize: 13,
    lineHeight: 20,
    color: colors.text.secondary,
    textAlign: 'center',
    marginTop: 6,
  },
});
