import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { colors, radii } from '@apex/shared';
import {
  ApexHeader,
  ApexIcon,
  HeritageProgressBar,
  HeritageScreen,
  HexagonFrame,
  SOFT_SHADOW,
} from '@/components/ui';
import { useMobileStore } from '@/services/MobileStoreContext';

export default function AchievementsScreen() {
  const router = useRouter();
  const {
    badges,
    user,
    uiState,
    isAuthenticated,
    refreshAchievements,
    refreshPublicData,
  } = useMobileStore();

  useEffect(() => {
    if (isAuthenticated) {
      void refreshAchievements();
    }
  }, [isAuthenticated, refreshAchievements]);

  const unlockedCount = badges.filter((b) =>
    user.unlocked_badges.includes(b.id)
  ).length;
  const progressPercent =
    badges.length > 0 ? Math.round((unlockedCount / badges.length) * 100) : 0;

  return (
    <HeritageScreen
      showTopClouds
      showBottomWave
      uiState={uiState}
      onRetry={() => void refreshPublicData()}
    >
      <ApexHeader title="Thành tích & Huy hiệu" onBack={() => router.back()} />

      <View style={[styles.summaryCard, SOFT_SHADOW]}>
        <View style={styles.summaryTop}>
          <ApexIcon name="trophy" size={28} variant="filled" />
          <View style={{ flex: 1 }}>
            <Text style={styles.summaryTitle}>
              {unlockedCount}/{badges.length} Huy hiệu Di sản
            </Text>
            <Text style={styles.summarySub}>
              Tổng điểm tích lũy: {user.points} điểm văn hóa
            </Text>
          </View>
        </View>
        <HeritageProgressBar progress={progressPercent} label="Tiến độ" />
      </View>

      <View style={styles.list}>
        {badges.map((badge) => {
          const unlocked = user.unlocked_badges.includes(badge.id);
          return (
            <View
              key={badge.id}
              style={[
                styles.badgeRow,
                SOFT_SHADOW,
                !unlocked && { opacity: 0.72 },
              ]}
            >
              <HexagonFrame unlocked={unlocked}>
                <ApexIcon
                  name={unlocked ? 'trophy' : 'star'}
                  size={24}
                  variant={unlocked ? 'filled' : 'outline'}
                  color={unlocked ? colors.brand.gold : colors.text.secondary}
                />
              </HexagonFrame>
              <View style={styles.badgeBody}>
                <Text style={styles.badgeName}>{badge.name}</Text>
                <Text style={styles.badgeReq}>{badge.requirement_text}</Text>
                <Text style={styles.badgePts}>
                  {unlocked ? 'Đã mở khóa' : 'Chưa mở khóa'} • +{badge.points}{' '}
                  điểm
                </Text>
              </View>
            </View>
          );
        })}
      </View>
    </HeritageScreen>
  );
}

const styles = StyleSheet.create({
  summaryCard: {
    backgroundColor: colors.surface.white,
    borderRadius: radii.xl,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    padding: 16,
    gap: 12,
    marginBottom: 16,
  },
  summaryTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  summaryTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.brand.deepGreen,
  },
  summarySub: {
    fontSize: 13,
    color: colors.text.secondary,
    marginTop: 2,
  },
  list: {
    gap: 12,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: colors.surface.white,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    padding: 12,
  },
  badgeBody: {
    flex: 1,
  },
  badgeName: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.brand.deepGreen,
  },
  badgeReq: {
    fontSize: 12,
    lineHeight: 18,
    color: colors.text.secondary,
    marginTop: 3,
  },
  badgePts: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.brand.jadeGreen,
    marginTop: 4,
  },
});
