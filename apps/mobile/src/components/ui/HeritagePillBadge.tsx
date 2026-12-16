import React from 'react';
import { StyleSheet, Text, View, type ViewStyle } from 'react-native';
import { colors, radii } from '@apex/shared';
import { ApexIcon } from './ApexIcon';

export function HeritagePillBadge({
  label,
  variant = 'gold',
  showStar = true,
  style,
}: {
  label: string;
  variant?: 'gold' | 'jade' | 'terracotta';
  showStar?: boolean;
  style?: ViewStyle;
}) {
  const bg =
    variant === 'gold'
      ? colors.brand.goldSoft
      : variant === 'jade'
      ? colors.surface.jadeTint
      : '#F6E5DA';
  const textColor =
    variant === 'gold'
      ? colors.brand.deepGreen
      : variant === 'jade'
      ? colors.brand.jadeGreen
      : colors.brand.brown;

  return (
    <View style={[styles.pillBadge, { backgroundColor: bg }, style]}>
      {showStar && (
        <ApexIcon
          name="star"
          size={14}
          variant="filled"
          color={variant === 'gold' ? colors.brand.gold : textColor}
        />
      )}
      <Text style={[styles.pillBadgeText, { color: textColor }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pillBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radii.pill,
    alignSelf: 'flex-start',
  },
  pillBadgeText: {
    fontSize: 13,
    fontWeight: '600',
  },
});
