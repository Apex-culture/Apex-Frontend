import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { colors, radii } from '@apex/shared';
import {
  ApexHeader,
  ApexIcon,
  GoldPillButton,
  HeritagePillBadge,
  HeritageScreen,
  PrimaryButton,
  SecondaryButton,
  SERIF_FONT,
  SOFT_SHADOW,
} from '@/components/ui';
import { useMobileStore } from '@/services/MobileStoreContext';

export default function TeacherHubScreen() {
  const router = useRouter();
  const { villages, uiState, setUiState } = useMobileStore();

  return (
    <HeritageScreen
      showTopClouds
      showBottomWave
      uiState={uiState}
      onRetry={() => setUiState('loaded')}
    >
      <ApexHeader
        title="Không gian Giáo viên"
        onBack={() => router.replace('/(tabs)')}
        rightSlot={
          <GoldPillButton
            label="Đổi vai trò"
            onPress={() => router.push('/role-select')}
          />
        }
      />

      <View style={[styles.introCard, SOFT_SHADOW]}>
        <HeritagePillBadge
          label="Giáo dục địa phương • 35 tiết/năm"
          variant="jade"
          showStar={false}
        />
        <Text style={styles.introTitle}>Bộ bài giảng Di sản 45 phút</Text>
        <Text style={styles.introDesc}>
          Thiết kế chữ lớn độ tương phản cao (WCAG &gt;= 4.5:1), tích hợp sẵn
          dòng thời gian, quy trình chế tác và nguồn trích dẫn chính thức để
          trình chiếu trực tiếp trên lớp học.
        </Text>
        <SecondaryButton
          label="Xem toàn bộ Thư mục Nguồn trích dẫn"
          onPress={() => router.push('/teacher/citations')}
          style={{ marginTop: 12 }}
        />
      </View>

      <Text style={styles.sectionTitle}>Chọn chuyên đề làng nghề</Text>
      <View style={styles.list}>
        {villages.map((village) => (
          <View key={village.id} style={[styles.lessonCard, SOFT_SHADOW]}>
            <View style={styles.lessonTop}>
              <Image
                source={{ uri: village.hero_image }}
                style={styles.lessonThumb}
              />
              <View style={{ flex: 1 }}>
                <Text style={styles.lessonName}>{village.name}</Text>
                <Text style={styles.lessonMeta}>
                  {village.district}, {village.province} • {village.heritage_age}
                </Text>
                <View style={styles.metaRow}>
                  <ApexIcon name="bookOpen" size={14} color={colors.brand.jadeGreen} />
                  <Text style={styles.metaText}>
                    {village.craft_steps.length} bước quy trình •{' '}
                    {village.sources.length} nguồn xác thực
                  </Text>
                </View>
              </View>
            </View>

            <View style={styles.actionRow}>
              <PrimaryButton
                label="Trình chiếu lớp học"
                iconRight="easel-outline"
                onPress={() => router.push(`/teacher/classroom/${village.slug}`)}
                style={{ flex: 1, paddingVertical: 10 }}
              />
              <SecondaryButton
                label="Quiz lớp"
                onPress={() => router.push(`/villages/${village.slug}/quiz`)}
                style={{ paddingHorizontal: 14, paddingVertical: 10 }}
              />
            </View>
          </View>
        ))}
      </View>
    </HeritageScreen>
  );
}

const styles = StyleSheet.create({
  introCard: {
    backgroundColor: colors.surface.white,
    borderRadius: radii.xl,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    padding: 16,
    marginBottom: 18,
  },
  introTitle: {
    fontFamily: SERIF_FONT,
    fontSize: 21,
    fontWeight: '700',
    color: colors.brand.deepGreen,
    marginTop: 10,
  },
  introDesc: {
    fontSize: 14,
    lineHeight: 21,
    color: colors.text.primary,
    marginTop: 6,
  },
  sectionTitle: {
    fontFamily: SERIF_FONT,
    fontSize: 18,
    fontWeight: '700',
    color: colors.brand.deepGreen,
    marginBottom: 10,
  },
  list: {
    gap: 14,
  },
  lessonCard: {
    backgroundColor: colors.surface.white,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    padding: 14,
    gap: 12,
  },
  lessonTop: {
    flexDirection: 'row',
    gap: 12,
  },
  lessonThumb: {
    width: 78,
    height: 78,
    borderRadius: radii.md,
    backgroundColor: colors.surface.parchment,
  },
  lessonName: {
    fontFamily: SERIF_FONT,
    fontSize: 17,
    fontWeight: '700',
    color: colors.brand.deepGreen,
  },
  lessonMeta: {
    fontSize: 13,
    color: colors.text.secondary,
    marginTop: 3,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 6,
  },
  metaText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.brand.jadeGreen,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
});
