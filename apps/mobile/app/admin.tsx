import React, { useEffect } from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { BRAND_INFO, colors, radii } from '@apex/shared';
import {
  ApexBrandHeader,
  HeritageScreen,
  PrimaryButton,
  SERIF_FONT,
  SOFT_SHADOW,
  SecondaryButton,
} from '@/components/ui';
import { useMobileStore } from '@/services/MobileStoreContext';

const WEB_ADMIN_URL =
  process.env.EXPO_PUBLIC_WEB_ADMIN_URL?.trim() || 'http://localhost:3001';

export default function AdminDashboardScreen() {
  const router = useRouter();
  const {
    isAuthenticated,
    activeRole,
    user,
    villages,
    publicArtisans,
    contributions,
    quizQuestions,
    logoutSession,
  } = useMobileStore();

  useEffect(() => {
    if (!isAuthenticated) {
      router.replace('/(auth)/login');
    } else if (activeRole !== 'admin') {
      router.replace('/(tabs)');
    }
  }, [activeRole, isAuthenticated, router]);

  const pendingContributions = contributions.filter(
    (c) => c.status === 'PENDING' || c.status === 'REVISION_REQUESTED'
  ).length;

  const handleLogout = async () => {
    await logoutSession();
    router.replace('/(tabs)');
  };

  if (!isAuthenticated || activeRole !== 'admin') {
    return null;
  }

  return (
    <HeritageScreen showTopClouds showBottomWave>
      {/* Top Bar with Username & Log Out */}
      <View style={styles.topBar}>
        <ApexBrandHeader compact />
        <View style={styles.topActions}>
          <View style={styles.userPill}>
            <Ionicons
              name="shield-checkmark"
              size={14}
              color={colors.brand.jadeGreen}
            />
            <Text style={styles.userPillText} numberOfLines={1}>
              {user.name}
            </Text>
          </View>
          <Pressable
            onPress={() => void handleLogout()}
            style={styles.logoutBtn}
            accessibilityRole="button"
            accessibilityLabel="Đăng xuất"
          >
            <Ionicons
              name="log-out-outline"
              size={15}
              color={colors.semantic.error}
            />
            <Text style={styles.logoutText}>Đăng xuất</Text>
          </Pressable>
        </View>
      </View>

      {/* Dashboard Hero Card */}
      <View style={[styles.heroCard, SOFT_SHADOW]}>
        <View style={styles.badge}>
          <Ionicons name="shield-checkmark-outline" size={13} color={colors.brand.deepGreen} />
          <Text style={styles.badgeText}>ADMIN DASHBOARD</Text>
        </View>
        <Text style={styles.heroTitle}>Bảng điều khiển Quản trị viên</Text>
        <Text style={styles.heroSub}>
          Xin chào {user.name} ({user.email}). Bạn đang truy cập hệ thống{' '}
          {BRAND_INFO.name} với quyền Quản trị viên.
        </Text>
      </View>

      {/* Metrics Grid */}
      <View style={styles.statsGrid}>
        <View style={[styles.statCard, SOFT_SHADOW]}>
          <Ionicons name="location-outline" size={20} color={colors.brand.jadeGreen} />
          <Text style={styles.statValue}>{villages.length}</Text>
          <Text style={styles.statLabel}>Làng nghề đã xuất bản</Text>
        </View>
        <View style={[styles.statCard, SOFT_SHADOW]}>
          <Ionicons name="people-outline" size={20} color={colors.brand.jadeGreen} />
          <Text style={styles.statValue}>{publicArtisans.length}</Text>
          <Text style={styles.statLabel}>Hồ sơ nghệ nhân</Text>
        </View>
        <View style={[styles.statCard, SOFT_SHADOW]}>
          <Ionicons name="document-text-outline" size={20} color={colors.brand.brown} />
          <Text style={styles.statValue}>{pendingContributions}</Text>
          <Text style={styles.statLabel}>Đóng góp chờ duyệt</Text>
        </View>
        <View style={[styles.statCard, SOFT_SHADOW]}>
          <Ionicons name="help-circle-outline" size={20} color={colors.brand.gold} />
          <Text style={styles.statValue}>{quizQuestions.length}</Text>
          <Text style={styles.statLabel}>Câu hỏi Quiz di sản</Text>
        </View>
      </View>

      {/* Quick Actions */}
      <View style={[styles.actionsCard, SOFT_SHADOW]}>
        <Text style={styles.sectionTitle}>Thao tác nhanh</Text>
        <PrimaryButton
          label="Mở Cổng Web Admin CMS"
          onPress={() => {
            void Linking.openURL(WEB_ADMIN_URL);
          }}
        />
        <SecondaryButton
          label="Xem Trang chủ Người dùng"
          onPress={() => router.replace('/(tabs)')}
        />
      </View>
    </HeritageScreen>
  );
}

const styles = StyleSheet.create({
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 14,
  },
  topActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexShrink: 1,
  },
  userPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    maxWidth: 130,
    backgroundColor: colors.surface.white,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    borderRadius: radii.pill,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  userPillText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.brand.deepGreen,
    flexShrink: 1,
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.semantic.errorBg,
    borderWidth: 1,
    borderColor: colors.semantic.error,
    borderRadius: radii.pill,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  logoutText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.semantic.error,
  },
  heroCard: {
    backgroundColor: colors.surface.white,
    borderRadius: radii.xl,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    padding: 18,
    marginBottom: 16,
    gap: 8,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    alignSelf: 'flex-start',
    backgroundColor: colors.brand.goldSoft,
    borderRadius: radii.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.brand.deepGreen,
    letterSpacing: 0.6,
  },
  heroTitle: {
    fontSize: 22,
    lineHeight: 30,
    fontWeight: '700',
    fontFamily: SERIF_FONT,
    color: colors.brand.deepGreen,
  },
  heroSub: {
    fontSize: 13.5,
    lineHeight: 20,
    color: colors.text.secondary,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 16,
  },
  statCard: {
    flexBasis: '47%',
    flexGrow: 1,
    backgroundColor: colors.surface.white,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    padding: 14,
    gap: 6,
  },
  statValue: {
    fontSize: 24,
    fontWeight: '700',
    fontFamily: SERIF_FONT,
    color: colors.brand.deepGreen,
  },
  statLabel: {
    fontSize: 12.5,
    color: colors.text.secondary,
  },
  actionsCard: {
    backgroundColor: colors.surface.white,
    borderRadius: radii.xl,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    padding: 18,
    gap: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    fontFamily: SERIF_FONT,
    color: colors.brand.deepGreen,
  },
});
