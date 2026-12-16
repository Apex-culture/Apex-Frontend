import React from 'react';
import { Pressable, StyleSheet, Text, type ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radii } from '@apex/shared';
import { SOFT_SHADOW } from './theme';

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
});
