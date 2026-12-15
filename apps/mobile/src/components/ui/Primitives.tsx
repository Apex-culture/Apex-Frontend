import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radii, type UiDemoState } from '@apex/shared';
import { SOFT_SHADOW } from './HeritageDecorations';

export function PrimaryButton({
  label,
  onPress,
  disabled,
  iconRight,
  style,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  iconRight?: keyof typeof Ionicons.glyphMap;
  style?: ViewStyle;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.primaryBtn,
        SOFT_SHADOW,
        pressed && { opacity: 0.9 },
        disabled && { opacity: 0.5 },
        style,
      ]}
    >
      <Text style={styles.primaryBtnText}>{label}</Text>
      {iconRight && (
        <Ionicons name={iconRight} size={17} color={colors.text.onPrimary} />
      )}
    </Pressable>
  );
}

export function GoldPillButton({
  label,
  onPress,
  iconLeft,
  iconRight,
  style,
}: {
  label: string;
  onPress: () => void;
  iconLeft?: keyof typeof Ionicons.glyphMap;
  iconRight?: keyof typeof Ionicons.glyphMap;
  style?: ViewStyle;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.goldBtn,
        pressed && { opacity: 0.9 },
        style,
      ]}
    >
      {iconLeft && (
        <Ionicons name={iconLeft} size={14} color={colors.text.onGold} />
      )}
      <Text style={styles.goldBtnText}>{label}</Text>
      {iconRight && (
        <Ionicons name={iconRight} size={14} color={colors.text.onGold} />
      )}
    </Pressable>
  );
}

export function SecondaryButton({
  label,
  onPress,
  style,
}: {
  label: string;
  onPress: () => void;
  style?: ViewStyle;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.secondaryBtn,
        pressed && { opacity: 0.85 },
        style,
      ]}
    >
      <Text style={styles.secondaryBtnText}>{label}</Text>
    </Pressable>
  );
}

export function FilterChip({
  label,
  active,
  onPress,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.chip,
        active ? styles.chipActive : styles.chipInactive,
        !active && SOFT_SHADOW,
      ]}
    >
      <Text
        style={[
          styles.chipText,
          active ? styles.chipTextActive : styles.chipTextInactive,
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

export function GoldTagBadge({
  label,
  icon = 'star',
}: {
  label: string;
  icon?: keyof typeof Ionicons.glyphMap;
}) {
  return (
    <View style={styles.goldTag}>
      <Ionicons name={icon} size={13} color={colors.semantic.warning} />
      <Text style={styles.goldTagText}>{label}</Text>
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
  const clamped = Math.max(0, Math.min(100, percent));
  return (
    <View style={styles.progressRow}>
      <View style={styles.progressTrack}>
        <View style={[styles.progressFill, { width: `${clamped}%` }]} />
      </View>
      {label ? <Text style={styles.progressLabel}>{label}</Text> : null}
    </View>
  );
}

export function StateContainer({
  uiState,
  onRetry,
  emptyTitle = 'Không tìm thấy kết quả phù hợp',
  emptySubtitle = 'Hãy thử xóa bộ lọc hoặc tìm kiếm với từ khóa khác.',
  children,
}: {
  uiState: UiDemoState;
  onRetry: () => void;
  emptyTitle?: string;
  emptySubtitle?: string;
  children: React.ReactNode;
}) {
  if (uiState === 'loading') {
    return (
      <View style={[styles.stateBox, SOFT_SHADOW]}>
        <ActivityIndicator size="large" color={colors.brand.jadeGreen} />
        <Text style={styles.stateTitle}>Đang tải tư liệu di sản...</Text>
        <Text style={styles.stateDesc}>Trạng thái Loading theo chuẩn UI Apex</Text>
      </View>
    );
  }

  if (uiState === 'empty') {
    return (
      <View style={[styles.stateBox, SOFT_SHADOW]}>
        <Ionicons
          name="folder-open-outline"
          size={38}
          color={colors.brand.brown}
        />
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
      <View style={[styles.stateBox, styles.errorBox]}>
        <Ionicons
          name="alert-circle-outline"
          size={38}
          color={colors.semantic.error}
        />
        <Text style={[styles.stateTitle, { color: colors.semantic.error }]}>
          Không thể kết nối dữ liệu
        </Text>
        <Text style={styles.stateDesc}>
          Đang mô phỏng trạng thái Error để kiểm thử giao diện.
        </Text>
        <PrimaryButton
          label="Thử lại"
          onPress={onRetry}
          style={{ marginTop: 12, paddingHorizontal: 28 }}
        />
      </View>
    );
  }

  return <>{children}</>;
}

const styles = StyleSheet.create({
  primaryBtn: {
    backgroundColor: colors.brand.jadeGreen,
    borderRadius: radii.pill,
    paddingVertical: 14,
    paddingHorizontal: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  primaryBtnText: {
    color: colors.text.onPrimary,
    fontSize: 15,
    fontWeight: '600',
  },
  goldBtn: {
    backgroundColor: colors.brand.gold,
    borderRadius: radii.pill,
    paddingVertical: 7,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  goldBtnText: {
    color: colors.text.onGold,
    fontSize: 13,
    fontWeight: '700',
  },
  secondaryBtn: {
    backgroundColor: colors.surface.white,
    borderWidth: 1,
    borderColor: 'rgba(214, 184, 90, 0.45)',
    borderRadius: radii.pill,
    paddingVertical: 11,
    paddingHorizontal: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryBtnText: {
    color: colors.brand.deepGreen,
    fontSize: 14,
    fontWeight: '600',
  },
  chip: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: radii.pill,
  },
  chipActive: {
    backgroundColor: colors.brand.jadeGreen,
  },
  chipInactive: {
    backgroundColor: colors.surface.white,
  },
  chipText: { fontSize: 13, fontWeight: '600' },
  chipTextActive: { color: colors.text.onPrimary },
  chipTextInactive: { color: colors.brand.deepGreen },
  goldTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.brand.goldSoft,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: radii.pill,
    alignSelf: 'flex-start',
  },
  goldTagText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.brand.deepGreen,
  },
  progressRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  progressTrack: {
    flex: 1,
    height: 7,
    borderRadius: radii.pill,
    backgroundColor: '#E9E2CE',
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
  stateBox: {
    margin: 12,
    padding: 28,
    borderRadius: 24,
    backgroundColor: colors.surface.white,
    alignItems: 'center',
    gap: 6,
  },
  errorBox: {
    backgroundColor: colors.semantic.errorBg,
  },
  stateTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.brand.deepGreen,
    textAlign: 'center',
    marginTop: 6,
  },
  stateDesc: {
    fontSize: 13,
    color: colors.text.secondary,
    textAlign: 'center',
  },
});
