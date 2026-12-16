import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, layout, radii } from '@apex/shared';
import { SERIF_FONT } from './theme';

export function ApexHeader({
  title,
  onBack,
  rightSlot,
}: {
  title: string;
  onBack?: () => void;
  rightSlot?: React.ReactNode;
}) {
  return (
    <View style={styles.header}>
      {onBack ? (
        <Pressable onPress={onBack} hitSlop={10} style={styles.headerBack}>
          <Ionicons name="chevron-back" size={24} color={colors.brand.deepGreen} />
        </Pressable>
      ) : (
        <View style={styles.headerSpacer} />
      )}
      <Text style={styles.headerTitle} numberOfLines={1}>
        {title}
      </Text>
      <View style={styles.headerRight}>{rightSlot}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    zIndex: layout.zIndex.floating,
  },
  headerBack: {
    width: 38,
    height: 38,
    borderRadius: radii.pill,
    backgroundColor: colors.surface.white,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerSpacer: { width: 38 },
  headerTitle: {
    flex: 1,
    textAlign: 'center',
    fontFamily: SERIF_FONT,
    fontSize: 20,
    fontWeight: '700',
    color: colors.brand.deepGreen,
    marginHorizontal: 8,
  },
  headerRight: {
    minWidth: 38,
    alignItems: 'flex-end',
  },
});
