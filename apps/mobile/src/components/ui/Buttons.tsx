import React from 'react';
import { StyleSheet, Text, type ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radii } from '@apex/shared';
import { HeritageLoader } from './HeritageLoader';
import { SOFT_SHADOW } from './HeritageDecorations';
import { TactilePressable } from './TactilePressable';

export function PrimaryButton({
  label,
  onPress,
  disabled,
  loading,
  iconRight,
  style,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  iconRight?: keyof typeof Ionicons.glyphMap;
  style?: ViewStyle;
}) {
  const isDisabled = disabled || loading;
  return (
    <TactilePressable
      onPress={onPress}
      disabled={isDisabled}
      scaleTo={0.965}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={[
        styles.primaryBtn,
        SOFT_SHADOW,
        isDisabled && { opacity: 0.55 },
        style,
      ]}
    >
      {loading ? (
        <HeritageLoader
          size="sm"
          color={colors.text.onPrimary}
          accentColor={colors.brand.gold}
        />
      ) : (
        <>
          <Text style={styles.primaryBtnText}>{label}</Text>
          {iconRight && (
            <Ionicons
              name={iconRight}
              size={17}
              color={colors.text.onPrimary}
            />
          )}
        </>
      )}
    </TactilePressable>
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
    <TactilePressable
      onPress={onPress}
      scaleTo={0.955}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={[styles.goldBtn, style]}
    >
      {iconLeft && (
        <Ionicons name={iconLeft} size={14} color={colors.text.onGold} />
      )}
      <Text style={styles.goldBtnText}>{label}</Text>
      {iconRight && (
        <Ionicons name={iconRight} size={14} color={colors.text.onGold} />
      )}
    </TactilePressable>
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
    <TactilePressable
      onPress={onPress}
      scaleTo={0.965}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={[styles.secondaryBtn, SOFT_SHADOW, style]}
    >
      <Text style={styles.secondaryBtnText}>{label}</Text>
    </TactilePressable>
  );
}

const styles = StyleSheet.create({
  primaryBtn: {
    backgroundColor: colors.brand.jadeGreen,
    borderRadius: radii.pill,
    borderBottomWidth: 4,
    borderBottomColor: '#0D3D2E',
    paddingVertical: 13,
    paddingHorizontal: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  primaryBtnText: {
    color: colors.text.onPrimary,
    fontSize: 16,
    fontWeight: '600',
    letterSpacing: 0.15,
  },
  goldBtn: {
    backgroundColor: colors.brand.gold,
    borderRadius: radii.pill,
    borderBottomWidth: 3,
    borderBottomColor: '#9E8231',
    paddingVertical: 9,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  goldBtnText: {
    color: colors.text.onGold,
    fontSize: 14,
    fontWeight: '700',
  },
  secondaryBtn: {
    backgroundColor: colors.surface.white,
    borderWidth: 1.25,
    borderColor: 'rgba(214, 184, 90, 0.55)',
    borderRadius: radii.pill,
    paddingVertical: 12,
    paddingHorizontal: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryBtnText: {
    color: colors.brand.deepGreen,
    fontSize: 15,
    fontWeight: '600',
  },
});
