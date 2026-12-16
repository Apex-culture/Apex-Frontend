import React from 'react';
import { Pressable, StyleSheet, Text, type ViewStyle } from 'react-native';
import { colors, radii } from '@apex/shared';
import { ApexIcon } from './ApexIcon';

export function LocationChip({
  label,
  onPress,
  style,
}: {
  label: string;
  onPress?: () => void;
  style?: ViewStyle;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      style={({ pressed }) => [
        styles.locationChip,
        pressed && onPress ? { opacity: 0.85 } : null,
        style,
      ]}
    >
      <Text style={styles.locationChipText}>{label}</Text>
      <ApexIcon
        name="mapPin"
        size={14}
        variant="filled"
        color={colors.brand.gold}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  locationChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: radii.pill,
    backgroundColor: colors.surface.white,
    borderWidth: 1,
    borderColor: colors.border.gold,
    alignSelf: 'flex-start',
  },
  locationChipText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.brand.deepGreen,
  },
});
