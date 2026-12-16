import React from 'react';
import { Image, Pressable, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radii } from '@apex/shared';
import { SOFT_SHADOW } from './theme';

export function VillageListItem({
  title,
  subtitle,
  imageUrl,
  onPress,
  style,
}: {
  title: string;
  subtitle: string;
  imageUrl: string;
  onPress: () => void;
  style?: ViewStyle;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.listItem,
        SOFT_SHADOW,
        pressed && { opacity: 0.92 },
        style,
      ]}
    >
      <Image source={{ uri: imageUrl }} style={styles.listThumb} />
      <View style={styles.listTextWrap}>
        <Text style={styles.listTitle} numberOfLines={1}>
          {title}
        </Text>
        <Text style={styles.listSubtitle} numberOfLines={1}>
          {subtitle}
        </Text>
      </View>
      <Ionicons name="chevron-forward" size={20} color={colors.brand.jadeGreen} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface.white,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    padding: 10,
    gap: 12,
  },
  listThumb: {
    width: 68,
    height: 52,
    borderRadius: radii.md,
    backgroundColor: colors.surface.parchment,
  },
  listTextWrap: {
    flex: 1,
  },
  listTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.brand.deepGreen,
  },
  listSubtitle: {
    fontSize: 13,
    color: colors.text.secondary,
    marginTop: 2,
  },
});
