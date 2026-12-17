import React from 'react';
import {
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, radii } from '@apex/shared';
import {
  ApexHeader,
  PrimaryButton,
  SERIF_FONT,
  SecondaryButton,
  useResponsive,
} from '@/components/ui';
import { useMobileStore } from '@/services/MobileStoreContext';

const STATUS_LABELS: Record<string, { label: string; color: string; bg: string }> = {
  PENDING: { label: 'Chờ duyệt', color: '#C2820A', bg: '#FDF3DC' },
  APPROVED: { label: 'Đã phê duyệt', color: '#245A73', bg: '#E7F2F7' },
  REVISION_REQUESTED: { label: 'Yêu cầu sửa', color: '#A96F4C', bg: '#FFF0E0' },
  PUBLISHED: { label: 'Đã xuất bản', color: '#17634B', bg: '#E6F1EC' },
  REJECTED: { label: 'Từ chối', color: '#C0392B', bg: '#FCEAEA' },
};

export default function ContributionsListScreen() {
  const router = useRouter();
  const { contributions } = useMobileStore();
  const { screenPadding, maxContentWidth } = useResponsive();

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(tabs)');
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          {
            paddingHorizontal: screenPadding,
            maxWidth: maxContentWidth,
            width: '100%',
            alignSelf: 'center',
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <ApexHeader title="Đóng góp của cộng đồng" onBack={handleBack} />

        <PrimaryButton
          label="Gửi tư liệu / Câu chuyện mới"
          iconRight="add-circle-outline"
          onPress={() => router.push('/contribute/new')}
        />

        <View style={{ flexDirection: 'row', gap: 8 }}>
          <SecondaryButton
            label="Quyền ghi công & Đạo đức"
            onPress={() => router.push('/contribute/guidelines')}
            style={{ flex: 1 }}
          />
          <SecondaryButton
            label="Đổi vai trò"
            onPress={() => router.push('/role-select')}
          />
        </View>

        <View style={{ gap: 12 }}>
          {contributions.map((item) => {
            const badge = STATUS_LABELS[item.status] ?? STATUS_LABELS.PENDING;
            return (
              <View key={item.id} style={styles.card}>
                <View style={styles.rowBetween}>
                  <Text style={styles.villageTag}>{item.village_name}</Text>
                  <View
                    style={[styles.statusPill, { backgroundColor: badge.bg }]}
                  >
                    <Text style={[styles.statusText, { color: badge.color }]}>
                      {badge.label}
                    </Text>
                  </View>
                </View>
                <Text style={styles.itemTitle}>{item.title}</Text>
                <Text style={styles.meta}>
                  Loại: {item.type.toUpperCase()} · Ghi công: {item.attribution_name}
                </Text>
                <Text style={styles.meta}>
                  Quyền sử dụng (consent):{' '}
                  {item.consent_verified ? '✓ Đã xác nhận' : '✕ Chưa xác nhận'}
                </Text>
                {item.reviewer_note && (
                  <Text style={styles.note}>
                    Phản hồi Admin: {item.reviewer_note}
                  </Text>
                )}
                <SecondaryButton
                  label="Xem trước hiển thị (Preview)"
                  onPress={() => router.push(`/contribute/preview/${item.id}`)}
                  style={{ marginTop: 6, paddingVertical: 8 }}
                />
              </View>
            );
          })}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surface.cream },
  scroll: {
    maxWidth: 430,
    width: '100%',
    alignSelf: 'center',
    padding: 18,
    gap: 14,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    fontSize: 19,
    fontWeight: '700',
    color: colors.brand.deepGreen,
    fontFamily: SERIF_FONT,
  },
  card: {
    backgroundColor: colors.surface.white,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    padding: 14,
    gap: 6,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  villageTag: {
    fontSize: 11.5,
    fontWeight: '700',
    color: colors.brand.brown,
  },
  statusPill: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: radii.pill,
  },
  statusText: { fontSize: 11, fontWeight: '700' },
  itemTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.brand.deepGreen,
  },
  meta: { fontSize: 12, color: colors.text.secondary },
  note: {
    fontSize: 12,
    color: colors.brand.deepGreen,
    backgroundColor: colors.surface.parchment,
    padding: 8,
    borderRadius: radii.sm,
    marginTop: 2,
  },
});
