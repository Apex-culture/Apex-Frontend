import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { colors, radii } from '@apex/shared';
import {
  ApexHeader,
  HeritagePillBadge,
  HeritageScreen,
  SecondaryButton,
  SERIF_FONT,
  SOFT_SHADOW,
} from '@/components/ui';
import { useMobileStore } from '@/services/MobileStoreContext';
import { safeBack } from '@/utils/navigation';

export default function ContributionPreviewScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { contributions } = useMobileStore();

  const item = contributions.find((c) => c.id === id) ?? contributions[0];

  if (!item) {
    return (
      <HeritageScreen showTopClouds>
        <ApexHeader title="Xem trước tư liệu" onBack={() => safeBack(router, '/contribute')} />
        <Text style={styles.emptyText}>Không tìm thấy tư liệu cần xem trước.</Text>
      </HeritageScreen>
    );
  }

  return (
    <HeritageScreen showTopClouds showBottomWave>
      <ApexHeader title="Xem trước trước xuất bản" onBack={() => safeBack(router, '/contribute')} />

      <View style={[styles.noticeBanner, SOFT_SHADOW]}>
        <Text style={styles.noticeTitle}>Chế độ Xem trước (Assisted CMS)</Text>
        <Text style={styles.noticeDesc}>
          Đây là cách tư liệu và thông tin ghi công nghệ nhân sẽ hiển thị công
          khai sau khi Biên tập viên xác nhận đồng thuận xuất bản.
        </Text>
      </View>

      <View style={[styles.previewCard, SOFT_SHADOW]}>
        <Image
          source={{
            uri:
              item.media_url.startsWith('http')
                ? item.media_url
                : 'https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?auto=format&fit=crop&w=800&q=80',
          }}
          style={styles.heroImg}
        />

        <View style={styles.tagRow}>
          <HeritagePillBadge
            label={item.village_name}
            variant="jade"
            showStar={false}
          />
          <HeritagePillBadge
            label={
              item.consent_verified
                ? 'Đã xác nhận đồng thuận'
                : 'Chưa ký đồng thuận'
            }
            variant={item.consent_verified ? 'gold' : 'terracotta'}
            showStar={item.consent_verified}
          />
        </View>

        <Text style={styles.title}>{item.title}</Text>
        <Text style={styles.desc}>{item.description}</Text>

        <View style={styles.attributionBox}>
          <Text style={styles.attrLabel}>Ghi công chủ thể di sản (Bắt buộc):</Text>
          <Text style={styles.attrValue}>
            {item.attribution_name} ({item.contributor_role})
          </Text>
          <Text style={styles.sourceNote}>Nguồn: {item.source_note}</Text>
        </View>

        {item.reviewer_note ? (
          <View style={styles.reviewerBox}>
            <Text style={styles.reviewerTitle}>Ghi chú từ Biên tập viên:</Text>
            <Text style={styles.reviewerText}>{item.reviewer_note}</Text>
          </View>
        ) : null}
      </View>

      <SecondaryButton
        label="Quay lại Trung tâm đóng góp"
        onPress={() => safeBack(router, '/contribute')}
        style={{ marginTop: 14 }}
      />
    </HeritageScreen>
  );
}

const styles = StyleSheet.create({
  emptyText: {
    fontSize: 14,
    color: colors.text.secondary,
    textAlign: 'center',
    marginTop: 24,
  },
  noticeBanner: {
    backgroundColor: colors.brand.goldSoft,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border.gold,
    padding: 14,
    marginBottom: 14,
  },
  noticeTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.brand.deepGreen,
  },
  noticeDesc: {
    fontSize: 13,
    lineHeight: 19,
    color: colors.text.primary,
    marginTop: 4,
  },
  previewCard: {
    backgroundColor: colors.surface.white,
    borderRadius: radii.xl,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    padding: 16,
  },
  heroImg: {
    width: '100%',
    height: 180,
    borderRadius: radii.lg,
    backgroundColor: colors.surface.parchment,
    marginBottom: 12,
  },
  tagRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 10,
  },
  title: {
    fontFamily: SERIF_FONT,
    fontSize: 22,
    fontWeight: '700',
    color: colors.brand.deepGreen,
  },
  desc: {
    fontSize: 15,
    lineHeight: 23,
    color: colors.text.primary,
    marginTop: 8,
  },
  attributionBox: {
    backgroundColor: colors.surface.parchment,
    borderRadius: radii.md,
    padding: 12,
    marginTop: 14,
  },
  attrLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.text.secondary,
  },
  attrValue: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.brand.jadeGreen,
    marginTop: 2,
  },
  sourceNote: {
    fontSize: 12,
    color: colors.text.secondary,
    marginTop: 4,
  },
  reviewerBox: {
    backgroundColor: colors.semantic.warningBg,
    borderRadius: radii.md,
    padding: 12,
    marginTop: 12,
  },
  reviewerTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.semantic.warning,
  },
  reviewerText: {
    fontSize: 13,
    color: colors.text.primary,
    marginTop: 4,
  },
});
