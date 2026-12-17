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

export default function SavedCollectionScreen() {
  const router = useRouter();
  const { villages, user, uiState, setUiState } = useMobileStore();

  const savedVillages = villages.filter((v) =>
    user.saved_village_ids.includes(v.id)
  );

  return (
    <HeritageScreen
      showTopClouds
      uiState={uiState}
      onRetry={() => setUiState('loaded')}
    >
      <ApexHeader title="Bộ sưu tập yêu thích" onBack={() => safeBack(router, '/(tabs)/profile')} />

      <HeritagePillBadge
        label={`${savedVillages.length} làng nghề đã lưu`}
        variant="gold"
        style={{ marginBottom: 14 }}
      />

      {savedVillages.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyTitle}>Chưa có làng nghề nào được lưu</Text>
          <Text style={styles.emptyDesc}>
            Hãy nhấn biểu tượng trái tim ở trang làng nghề để lưu lại vào hành
            trình khám phá của bạn.
          </Text>
          <PrimaryButton
            label="Khám phá làng nghề"
            iconRight="arrow-forward"
            onPress={() => router.push('/villages')}
            style={{ marginTop: 14 }}
          />
        </View>
      ) : (
        <View style={styles.list}>
          {savedVillages.map((v) => (
            <VillageListItem
              key={v.id}
              title={v.name}
              subtitle={`${v.district}, ${v.province} • ${v.heritage_age}`}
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
