import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { colors, radii } from '@apex/shared';
import {
  ApexHeader,
  ApexIcon,
  HeritagePillBadge,
  HeritageScreen,
  SERIF_FONT,
  SOFT_SHADOW,
} from '@/components/ui';
import { useMobileStore } from '@/services/MobileStoreContext';
import { safeBack } from '@/utils/navigation';

export default function TeacherCitationsScreen() {
  const router = useRouter();
  const { villages } = useMobileStore();

  return (
    <HeritageScreen showTopClouds showBottomWave>
      <ApexHeader title="Thư mục Nguồn trích dẫn" onBack={() => safeBack(router, '/teacher')} />

      <HeritagePillBadge
        label="Tư liệu đã kiểm chứng học thuật"
        variant="jade"
        showStar={false}
        style={{ marginBottom: 14 }}
      />

      <View style={styles.list}>
        {villages.map((village) => (
          <View key={village.id} style={[styles.card, SOFT_SHADOW]}>
            <Text style={styles.villageName}>{village.name}</Text>
            <Text style={styles.villageLoc}>
              {village.district}, {village.province}
            </Text>
            <View style={styles.sourcesWrap}>
              {village.sources.map((src) => (
                <View key={src.id} style={styles.sourceRow}>
                  <ApexIcon
                    name="bookOpen"
                    size={16}
                    color={colors.brand.jadeGreen}
                  />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.sourceTitle}>{src.title}</Text>
                    <Text style={styles.sourceMeta}>
                      {src.publisher} • Năm {src.year}
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          </View>
        ))}
      </View>
    </HeritageScreen>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: 12,
  },
  card: {
    backgroundColor: colors.surface.white,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    padding: 14,
  },
  villageName: {
    fontFamily: SERIF_FONT,
    fontSize: 17,
    fontWeight: '700',
    color: colors.brand.deepGreen,
  },
  villageLoc: {
    fontSize: 12,
    color: colors.text.secondary,
    marginTop: 2,
  },
  sourcesWrap: {
    marginTop: 10,
    gap: 8,
  },
  sourceRow: {
    flexDirection: 'row',
    gap: 8,
    backgroundColor: colors.surface.cream,
    borderRadius: radii.md,
    padding: 10,
  },
  sourceTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.text.primary,
  },
  sourceMeta: {
    fontSize: 12,
    color: colors.text.secondary,
    marginTop: 2,
  },
});
