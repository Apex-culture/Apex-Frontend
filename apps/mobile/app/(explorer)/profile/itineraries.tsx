import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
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
  HeritageMobileCanvas,
  PrimaryButton,
  SERIF_FONT,
  SOFT_SHADOW,
} from '@/components/ui';
import {
  ItineraryService,
  type SavedItineraryDto,
} from '@/services/api/itinerary.service';
import { safeBack } from '@/utils/navigation';

export default function MyItinerariesScreen() {
  const router = useRouter();
  const [items, setItems] = useState<SavedItineraryDto[]>([]);
  const [status, setStatus] = useState<'loading' | 'loaded' | 'empty' | 'error'>(
    'loading',
  );
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadList = useCallback(async () => {
    setStatus('loading');
    try {
      const data = await ItineraryService.getMyItineraries();
      setItems(data);
      setStatus(data.length > 0 ? 'loaded' : 'empty');
    } catch {
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const data = await ItineraryService.getMyItineraries();
        if (!active) return;
        setItems(data);
        setStatus(data.length > 0 ? 'loaded' : 'empty');
      } catch {
        if (active) setStatus('error');
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const handleConfirmDelete = async () => {
    if (!confirmDeleteId || deleting) return;
    setDeleting(true);
    try {
      await ItineraryService.remove(confirmDeleteId);
      setItems((prev) => {
        const next = prev.filter((item) => item.id !== confirmDeleteId);
        setStatus(next.length > 0 ? 'loaded' : 'empty');
        return next;
      });
      setConfirmDeleteId(null);
    } catch {
      setConfirmDeleteId(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <HeritageMobileCanvas showTopClouds={false} showBottomWaves>
      <SafeAreaView style={styles.safe}>
        <View style={styles.header}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Quay lại"
            onPress={() => safeBack(router)}
            style={styles.backBtn}
          >
            <Ionicons
              name="chevron-back"
              size={22}
              color={colors.brand.deepGreen}
            />
          </Pressable>
          <Text style={styles.headerTitle}>Lịch trình của tôi</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Tạo lịch trình mới"
            onPress={() => router.push('/ai-planner' as never)}
            style={styles.backBtn}
          >
            <Ionicons
              name="sparkles-outline"
              size={19}
              color={colors.brand.jadeGreen}
            />
          </Pressable>
        </View>

        <ScrollView contentContainerStyle={styles.scroll}>
          {status === 'loading' && (
            <View style={styles.centerCard}>
              <ActivityIndicator color={colors.brand.jadeGreen} />
              <Text style={styles.muted}>Đang tải lịch trình đã lưu...</Text>
            </View>
          )}

          {status === 'error' && (
            <View style={styles.centerCard}>
              <Ionicons
                name="cloud-offline-outline"
                size={32}
                color={colors.semantic.error}
              />
              <Text style={styles.errorText}>
                Không thể tải danh sách lịch trình.
              </Text>
              <PrimaryButton label="Thử lại" onPress={loadList} />
            </View>
          )}

          {status === 'empty' && (
            <View style={styles.centerCard}>
              <Ionicons
                name="map-outline"
                size={36}
                color={colors.brand.jadeGreen}
              />
              <Text style={styles.emptyTitle}>Chưa có lịch trình nào</Text>
              <Text style={styles.muted}>
                Hãy dùng Trợ lý AI Làng nghề để tạo và lưu lại lịch trình yêu
                thích cho chuyến đi sắp tới!
              </Text>
              <PrimaryButton
                label="Tạo lịch trình với AI"
                onPress={() => router.push('/ai-planner' as never)}
              />
            </View>
          )}

          {status === 'loaded' &&
            items.map((item) => {
              const expanded = expandedId === item.id;
              const schedule = Array.isArray(item.scheduleData)
                ? item.scheduleData
                : [];
              const budgetStr =
                item.estimatedBudget !== null &&
                item.estimatedBudget !== undefined
                  ? `~${Number(item.estimatedBudget).toLocaleString('vi-VN')}đ`
                  : null;

              return (
                <View key={item.id} style={styles.card}>
                  <Pressable
                    onPress={() => setExpandedId(expanded ? null : item.id)}
                    style={styles.cardTop}
                  >
                    <View style={{ flex: 1, gap: 4 }}>
                      <Text style={styles.cardTitle}>{item.title}</Text>
                      <Text style={styles.cardMeta}>
                        {schedule.length} hoạt động
                        {item.durationDays ? ` · ${item.durationDays} ngày` : ''}
                        {budgetStr ? ` · ${budgetStr}` : ''}
                      </Text>
                    </View>
                    <Ionicons
                      name={expanded ? 'chevron-up' : 'chevron-down'}
                      size={20}
                      color={colors.brand.jadeGreen}
                    />
                  </Pressable>

                  {expanded && (
                    <View style={styles.timeline}>
                      {schedule.map((slot, idx) => (
                        <View
                          key={`${item.id}-${idx}`}
                          style={styles.slotItem}
                        >
                          <View style={styles.timeBadge}>
                            <Text style={styles.timeBadgeText}>
                              {slot.timeRange}
                            </Text>
                          </View>
                          <Text style={styles.slotLabel}>{slot.label}</Text>
                          <Text style={styles.slotActivity}>
                            {slot.activity}
                          </Text>
                          {slot.villageSlug && (
                            <Pressable
                              onPress={() =>
                                router.push(`/villages/${slot.villageSlug}`)
                              }
                            >
                              <Text style={styles.villageLink}>
                                Xem làng nghề →
                              </Text>
                            </Pressable>
                          )}
                        </View>
                      ))}
                    </View>
                  )}

                  <View style={styles.cardFooter}>
                    <Text style={styles.dateText}>
                      Lưu ngày{' '}
                      {new Date(item.createdAt).toLocaleDateString('vi-VN')}
                    </Text>
                    <Pressable
                      onPress={() => setConfirmDeleteId(item.id)}
                      style={styles.deleteBtn}
                    >
                      <Ionicons
                        name="trash-outline"
                        size={15}
                        color={colors.semantic.error}
                      />
                      <Text style={styles.deleteText}>Xóa</Text>
                    </Pressable>
                  </View>
                </View>
              );
            })}
        </ScrollView>

        <Modal
          visible={Boolean(confirmDeleteId)}
          transparent
          animationType="fade"
          onRequestClose={() => setConfirmDeleteId(null)}
        >
          <View style={styles.modalBackdrop}>
            <View style={styles.modalCard}>
              <Text style={styles.modalTitle}>Xóa lịch trình?</Text>
              <Text style={styles.muted}>
                Lịch trình này sẽ được xóa khỏi mục Lịch trình của tôi.
              </Text>
              <View style={styles.modalActions}>
                <Pressable
                  disabled={deleting}
                  onPress={() => setConfirmDeleteId(null)}
                  style={{ flex: 1 }}
                >
                  <View style={styles.cancelBtn}>
                    <Text style={styles.cancelText}>Hủy</Text>
                  </View>
                </Pressable>
                <Pressable
                  disabled={deleting}
                  onPress={handleConfirmDelete}
                  style={{ flex: 1 }}
                >
                  <View style={styles.confirmBtn}>
                    <Text style={styles.confirmText}>
                      {deleting ? 'Đang xóa...' : 'Xóa'}
                    </Text>
                  </View>
                </Pressable>
              </View>
            </View>
          </View>
        </Modal>
      </SafeAreaView>
    </HeritageMobileCanvas>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, zIndex: 2 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surface.white,
    borderWidth: 1,
    borderColor: '#E6DEC5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 19,
    fontWeight: '700',
    color: colors.brand.deepGreen,
    fontFamily: SERIF_FONT,
  },
  scroll: { padding: 16, gap: 12, paddingBottom: 48 },
  centerCard: {
    backgroundColor: colors.surface.white,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#E6DEC5',
    padding: 24,
    alignItems: 'center',
    gap: 10,
    ...SOFT_SHADOW,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.brand.deepGreen,
    fontFamily: SERIF_FONT,
  },
  muted: {
    fontSize: 13.5,
    color: colors.text.secondary,
    textAlign: 'center',
    lineHeight: 20,
  },
  errorText: {
    fontSize: 13.5,
    color: colors.semantic.error,
    fontWeight: '600',
  },
  card: {
    backgroundColor: colors.surface.white,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#E6DEC5',
    padding: 15,
    gap: 10,
    ...SOFT_SHADOW,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  cardTitle: {
    fontSize: 15.5,
    fontWeight: '700',
    color: colors.brand.deepGreen,
    fontFamily: SERIF_FONT,
  },
  cardMeta: { fontSize: 12.5, color: colors.text.secondary },
  timeline: {
    borderTopWidth: 1,
    borderTopColor: '#EFE9D6',
    paddingTop: 10,
    gap: 10,
  },
  slotItem: {
    backgroundColor: '#FBF8EE',
    borderRadius: 12,
    padding: 10,
    gap: 3,
  },
  timeBadge: {
    alignSelf: 'flex-start',
    backgroundColor: colors.brand.goldSoft,
    borderRadius: radii.sm,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  timeBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.brand.deepGreen,
  },
  slotLabel: {
    fontSize: 13.5,
    fontWeight: '700',
    color: colors.brand.deepGreen,
  },
  slotActivity: { fontSize: 13, color: colors.text.primary, lineHeight: 19 },
  villageLink: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.brand.jadeGreen,
    marginTop: 2,
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: '#EFE9D6',
    paddingTop: 8,
  },
  dateText: { fontSize: 12, color: colors.text.secondary },
  deleteBtn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  deleteText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: colors.semantic.error,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(18, 49, 39, 0.5)',
    justifyContent: 'center',
    padding: 20,
  },
  modalCard: {
    backgroundColor: colors.surface.white,
    borderRadius: 18,
    padding: 18,
    gap: 12,
    ...SOFT_SHADOW,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.brand.deepGreen,
    fontFamily: SERIF_FONT,
  },
  modalActions: { flexDirection: 'row', gap: 10 },
  cancelBtn: {
    height: 40,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: '#E6DEC5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelText: { fontSize: 13.5, fontWeight: '700', color: colors.brand.deepGreen },
  confirmBtn: {
    height: 40,
    borderRadius: radii.pill,
    backgroundColor: colors.semantic.error,
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmText: { fontSize: 13.5, fontWeight: '700', color: colors.surface.white },
});
