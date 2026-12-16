import React from 'react';
import { StyleSheet, Text, View, type ViewStyle } from 'react-native';
import { colors, radii } from '@apex/shared';
import { SOFT_SHADOW } from './theme';

export function HeritageProgressBar({
  progress,
  label,
  showPercent = true,
  style,
}: {
  /** Giá trị từ 0 đến 100 */
  progress: number;
  label?: string;
  showPercent?: boolean;
  style?: ViewStyle;
}) {
  const clamped = Math.max(0, Math.min(100, Math.round(progress)));
  return (
    <View style={[styles.progressContainer, SOFT_SHADOW, style]}>
      {label ? <Text style={styles.progressLabel}>{label}</Text> : null}
      <View style={styles.progressTrack}>
        <View style={[styles.progressFill, { width: `${clamped}%` }]} />
      </View>
      {showPercent && (
        <Text style={styles.progressPercent}>{clamped}%</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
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
  progressLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.text.secondary,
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
  progressPercent: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.brand.jadeGreen,
    minWidth: 36,
    textAlign: 'right',
  },
});
