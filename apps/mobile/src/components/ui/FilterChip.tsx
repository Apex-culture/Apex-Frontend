import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { colors, radii } from '@apex/shared';
import { SOFT_SHADOW } from './theme';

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

const styles = StyleSheet.create({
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
});
