import React, { useMemo, useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { colors, radii } from '@apex/shared';
import {
  ApexHeader,
  CraftProcessStepper,
  HeritagePillBadge,
  HeritageProgressBar,
  HeritageScreen,
  HeritageTimeline,
  PrimaryButton,
  SecondaryButton,
  SERIF_FONT,
  SOFT_SHADOW,
} from '@/components/ui';
import { useMobileStore } from '@/services/MobileStoreContext';
import { safeBack } from '@/utils/navigation';

export default function TeacherClassroomScreen() {
  const router = useRouter();
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const { villages, glossary } = useMobileStore();
  const [slideIdx, setSlideIdx] = useState(0);

  const village = useMemo(
    () => villages.find((v) => v.slug === slug) ?? villages[0],
    [villages, slug]
  );

  const villageGlossary = useMemo(
    () => glossary.filter((g) => g.village_id === village?.id),
    [glossary, village]
  );

  if (!village) return null;

  const slides = [
    {
      tag: 'Slide 1/4 • Tổng quan di sản (10 phút)',
      title: village.name,
      body: (
        <>
          <Image source={{ uri: village.hero_image }} style={styles.heroImg} />
          <Text style={styles.bigBody}>{village.overview}</Text>
          <View style={styles.quoteBox}>
            <Text style={styles.quoteTitle}>Ý nghĩa văn hóa cốt lõi</Text>
            <Text style={styles.quoteText}>{village.cultural_meaning}</Text>
          </View>
        </>
      ),
    },
    {
      tag: 'Slide 2/4 • Dòng thời gian lịch sử (10 phút)',
      title: `Hành trình ${village.heritage_age}`,
      body: <HeritageTimeline milestones={village.history_timeline} />,
    },
    {
      tag: 'Slide 3/4 • Quy trình chế tác thủ công (15 phút)',
      title: 'Các công đoạn tiêu biểu',
      body: (
        <>
          <CraftProcessStepper steps={village.craft_steps} />
          <View style={{ gap: 10, marginTop: 14 }}>
            {village.craft_steps.map((s) => (
              <View key={s.id} style={styles.stepDetail}>
                <Text style={styles.stepTitle}>{s.title}</Text>
                <Text style={styles.stepDesc}>{s.description}</Text>
                <Text style={styles.stepAttr}>Ghi công: {s.attribution_name}</Text>
              </View>
            ))}
          </View>
        </>
      ),
    },
    {
      tag: 'Slide 4/4 • Từ điển thuật ngữ & Thảo luận (10 phút)',
      title: 'Thuật ngữ nghề & Câu hỏi lớp học',
      body: (
        <View style={{ gap: 10 }}>
          {villageGlossary.map((g) => (
            <View key={g.id} style={styles.glossaryCard}>
              <Text style={styles.glossaryTerm}>{g.term}</Text>
              <Text style={styles.glossaryDef}>{g.definition}</Text>
            </View>
          ))}
          <View style={styles.quoteBox}>
            <Text style={styles.quoteTitle}>Gợi ý thảo luận cuối tiết</Text>
            <Text style={styles.quoteText}>
              Theo các em, thế hệ trẻ có thể làm gì để lan tỏa giá trị của{' '}
              {village.name} mà vẫn giữ nguyên bản sắc truyền thống?
            </Text>
          </View>
        </View>
      ),
    },
  ];

  const current = slides[slideIdx];
  const progress = Math.round(((slideIdx + 1) / slides.length) * 100);

  return (
    <HeritageScreen showTopClouds>
      <ApexHeader
        title="Chế độ Trình chiếu"
        onBack={() => safeBack(router, '/teacher')}
      />

      <HeritageProgressBar
        progress={progress}
        label={`Slide ${slideIdx + 1}/${slides.length}`}
        style={{ marginBottom: 14 }}
      />

      <View style={[styles.slideCard, SOFT_SHADOW]}>
        <HeritagePillBadge label={current.tag} variant="gold" showStar={false} />
        <Text style={styles.slideTitle}>{current.title}</Text>
        <View style={{ marginTop: 12 }}>{current.body}</View>

        {village.sources.length > 0 && (
          <View style={styles.citationFooter}>
            <Text style={styles.citationLabel}>
              Nguồn xác thực: {village.sources[0].title} —{' '}
              {village.sources[0].publisher} ({village.sources[0].year})
            </Text>
          </View>
        )}
      </View>

      <View style={styles.navRow}>
        <SecondaryButton
          label="Slide trước"
          onPress={() => setSlideIdx((i) => Math.max(0, i - 1))}
          style={{ flex: 1, opacity: slideIdx === 0 ? 0.45 : 1 }}
        />
        {slideIdx < slides.length - 1 ? (
          <PrimaryButton
            label="Slide tiếp theo"
            iconRight="arrow-forward"
            onPress={() => setSlideIdx((i) => Math.min(slides.length - 1, i + 1))}
            style={{ flex: 1 }}
          />
        ) : (
          <PrimaryButton
            label="Mở Quiz cả lớp"
            iconRight="trophy-outline"
            onPress={() => router.push(`/villages/${village.slug}/quiz`)}
            style={{ flex: 1 }}
          />
        )}
      </View>
    </HeritageScreen>
  );
}

const styles = StyleSheet.create({
  slideCard: {
    backgroundColor: colors.surface.white,
    borderRadius: radii.xl,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    padding: 18,
  },
  slideTitle: {
    fontFamily: SERIF_FONT,
    fontSize: 24,
    fontWeight: '700',
    color: colors.brand.deepGreen,
    marginTop: 10,
  },
  heroImg: {
    width: '100%',
    height: 175,
    borderRadius: radii.lg,
    marginBottom: 12,
  },
  bigBody: {
    fontSize: 16,
    lineHeight: 25,
    color: colors.text.primary,
  },
  quoteBox: {
    backgroundColor: colors.surface.parchment,
    borderRadius: radii.md,
    padding: 14,
    marginTop: 14,
  },
  quoteTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.brand.deepGreen,
  },
  quoteText: {
    fontSize: 15,
    lineHeight: 22,
    color: colors.text.primary,
    marginTop: 4,
  },
  stepDetail: {
    backgroundColor: colors.surface.cream,
    borderRadius: radii.md,
    padding: 12,
    borderWidth: 1,
    borderColor: colors.border.subtle,
  },
  stepTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.brand.deepGreen,
  },
  stepDesc: {
    fontSize: 14,
    lineHeight: 21,
    color: colors.text.primary,
    marginTop: 4,
  },
  stepAttr: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.brand.jadeGreen,
    marginTop: 6,
  },
  glossaryCard: {
    backgroundColor: colors.surface.cream,
    borderRadius: radii.md,
    padding: 12,
    borderWidth: 1,
    borderColor: colors.border.subtle,
  },
  glossaryTerm: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.brand.jadeGreen,
  },
  glossaryDef: {
    fontSize: 14,
    lineHeight: 21,
    color: colors.text.primary,
    marginTop: 4,
  },
  citationFooter: {
    marginTop: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.border.subtle,
  },
  citationLabel: {
    fontSize: 12,
    color: colors.text.secondary,
    fontStyle: 'italic',
  },
  navRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 16,
  },
});
