import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radii } from '@apex/shared';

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

const styles = StyleSheet.create({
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
});
