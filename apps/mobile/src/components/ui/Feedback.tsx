import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Easing,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radii, type UiDemoState } from '@apex/shared';
import { PrimaryButton, SecondaryButton } from './Buttons';
import { SOFT_SHADOW } from './HeritageDecorations';
import { HeritageLoader } from './HeritageLoader';

export { HeritageLoader };

export function SkeletonBlock({
  width = '100%',
  height = 16,
  borderRadius = 10,
  style,
}: {
  width?: number | `${number}%`;
  height?: number;
  borderRadius?: number;
  style?: ViewStyle;
}) {
  const pulse = useRef(new Animated.Value(0.55)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 850,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0.55,
          duration: 850,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [pulse]);

  return (
    <Animated.View
      style={[
        {
          width,
          height,
          borderRadius,
          backgroundColor: colors.surface.parchment,
          opacity: pulse,
        },
        style,
      ]}
    />
  );
}

function AnimatedProgressTrack({ percent }: { percent: number }) {
  const clamped = Math.max(0, Math.min(100, Math.round(percent)));
  const widthAnim = useRef(new Animated.Value(clamped)).current;

  useEffect(() => {
    Animated.timing(widthAnim, {
      toValue: clamped,
      duration: 420,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  }, [clamped, widthAnim]);

  const widthInterpolated = widthAnim.interpolate({
    inputRange: [0, 100],
    outputRange: ['0%', '100%'],
  });

  return (
    <View style={styles.progressTrack}>
      <Animated.View
        style={[styles.progressFill, { width: widthInterpolated }]}
      />
    </View>
  );
}

export function ProgressBar({
  percent,
  label,
}: {
  percent: number;
  label?: string;
}) {
  return (
    <View style={styles.progressRow}>
      <AnimatedProgressTrack percent={percent} />
      {label ? <Text style={styles.progressLabel}>{label}</Text> : null}
    </View>
  );
}

export function HeritageProgressBar({
  progress,
  label,
  showPercent = true,
  style,
}: {
  progress: number;
  label?: string;
  showPercent?: boolean;
  style?: ViewStyle;
}) {
  const clamped = Math.max(0, Math.min(100, Math.round(progress)));
  return (
    <View style={[styles.progressContainer, SOFT_SHADOW, style]}>
      {label ? <Text style={styles.progressSubLabel}>{label}</Text> : null}
      <AnimatedProgressTrack percent={clamped} />
      {showPercent && <Text style={styles.progressPercent}>{clamped}%</Text>}
    </View>
  );
}

export function StateContainer({
  uiState,
  onRetry,
  emptyTitle = 'Không tìm thấy kết quả phù hợp',
  emptySubtitle = 'Hãy thử xóa bộ lọc hoặc tìm kiếm với từ khóa khác.',
  errorMessage,
  children,
}: {
  uiState: UiDemoState;
  onRetry: () => void;
  emptyTitle?: string;
  emptySubtitle?: string;
  errorMessage?: string | null;
  children: React.ReactNode;
}) {
  if (uiState === 'loading') {
    return (
      <View style={styles.skeletonWrap}>
        <View style={[styles.stateBox, SOFT_SHADOW, { margin: 0 }]}>
          <HeritageLoader size="lg" />
          <Text style={styles.stateTitle}>Đang tải tư liệu di sản...</Text>
          <Text style={styles.stateDesc}>
            Kết nối kho dữ liệu làng nghề Việt Nam
          </Text>
        </View>
        <View style={[styles.skeletonCard, SOFT_SHADOW]}>
          <SkeletonBlock width="100%" height={116} borderRadius={14} />
          <SkeletonBlock width="68%" height={16} />
          <SkeletonBlock width="44%" height={12} />
        </View>
        <View style={styles.skeletonGrid}>
          <View style={[styles.skeletonMiniCard, SOFT_SHADOW]}>
            <SkeletonBlock width="100%" height={84} borderRadius={12} />
            <SkeletonBlock width="75%" height={14} />
            <SkeletonBlock width="55%" height={11} />
          </View>
          <View style={[styles.skeletonMiniCard, SOFT_SHADOW]}>
            <SkeletonBlock width="100%" height={84} borderRadius={12} />
            <SkeletonBlock width="75%" height={14} />
            <SkeletonBlock width="55%" height={11} />
          </View>
        </View>
      </View>
    );
  }

  if (uiState === 'empty') {
    return (
      <View style={[styles.stateBox, SOFT_SHADOW]}>
        <View style={styles.stateIconRing}>
          <Ionicons
            name="folder-open-outline"
            size={34}
            color={colors.brand.brown}
          />
        </View>
        <Text style={styles.stateTitle}>{emptyTitle}</Text>
        <Text style={styles.stateDesc}>{emptySubtitle}</Text>
        <SecondaryButton
          label="Khôi phục dữ liệu"
          onPress={onRetry}
          style={{ marginTop: 12 }}
        />
      </View>
    );
  }

  if (uiState === 'error') {
    return (
      <View style={[styles.stateBox, styles.errorBox, SOFT_SHADOW]}>
        <View style={[styles.stateIconRing, styles.errorIconRing]}>
          <Ionicons
            name="alert-circle-outline"
            size={34}
            color={colors.semantic.error}
          />
        </View>
        <Text style={[styles.stateTitle, { color: colors.semantic.error }]}>
          Không thể kết nối dữ liệu
        </Text>
        <Text style={styles.stateDesc}>
          {errorMessage || 'Vui lòng kiểm tra kết nối mạng và thử tải lại trang.'}
        </Text>
        <PrimaryButton
          label="Thử lại"
          iconRight="refresh"
          onPress={onRetry}
          style={{ marginTop: 12, paddingHorizontal: 28 }}
        />
      </View>
    );
  }

  return <>{children}</>;
}

const styles = StyleSheet.create({
  progressRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.surface.white,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    borderRadius: radii.pill,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  progressTrack: {
    flex: 1,
    height: 8,
    borderRadius: radii.pill,
    backgroundColor: colors.surface.parchment,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: radii.pill,
    backgroundColor: colors.brand.jadeGreen,
  },
  progressLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.brand.jadeGreen,
  },
  progressSubLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.text.secondary,
  },
  progressPercent: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.brand.jadeGreen,
    minWidth: 36,
    textAlign: 'right',
  },
  skeletonWrap: { gap: 12, paddingVertical: 4 },
  skeletonCard: {
    backgroundColor: colors.surface.white,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    padding: 12,
    gap: 10,
  },
  skeletonGrid: { flexDirection: 'row', gap: 12 },
  skeletonMiniCard: {
    flex: 1,
    backgroundColor: colors.surface.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    padding: 10,
    gap: 8,
  },
  stateBox: {
    margin: 12,
    padding: 26,
    borderRadius: 24,
    backgroundColor: colors.surface.white,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    alignItems: 'center',
    gap: 6,
  },
  stateIconRing: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: colors.surface.parchment,
    borderWidth: 1.5,
    borderColor: 'rgba(214, 184, 90, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  errorIconRing: {
    backgroundColor: '#FADBD8',
    borderColor: 'rgba(192, 57, 43, 0.35)',
  },
  errorBox: {
    backgroundColor: colors.semantic.errorBg,
    borderColor: 'rgba(192, 57, 43, 0.25)',
  },
  stateTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.brand.deepGreen,
    textAlign: 'center',
    marginTop: 4,
  },
  stateDesc: {
    fontSize: 13,
    lineHeight: 19,
    color: colors.text.secondary,
    textAlign: 'center',
  },
});
