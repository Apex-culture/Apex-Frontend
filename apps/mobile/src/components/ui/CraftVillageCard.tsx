import React from 'react';
import { Image, Pressable, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import { colors, radii, type Village } from '@apex/shared';
import { ApexIcon } from './ApexIcon';
import { SOFT_SHADOW } from './theme';

export function CraftVillageCard({
  village,
  isSaved = false,
  onToggleSave,
  onPress,
  style,
}: {
  village: Village;
  isSaved?: boolean;
  onToggleSave?: () => void;
  onPress: () => void;
  style?: ViewStyle;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.villageCard,
        SOFT_SHADOW,
        pressed && { opacity: 0.92 },
        style,
      ]}
    >
      <View style={styles.villageImgWrap}>
        <Image source={{ uri: village.hero_image }} style={styles.villageImg} />
        {onToggleSave && (
          <Pressable
            onPress={onToggleSave}
            hitSlop={8}
            style={styles.saveFab}
          >
            <ApexIcon
              name="heart"
              size={15}
              variant={isSaved ? 'filled' : 'outline'}
              color={isSaved ? colors.semantic.error : colors.brand.jadeGreen}
            />
          </Pressable>
        )}
      </View>
      <View style={styles.villageBody}>
        <Text style={styles.villageName} numberOfLines={1}>
          {village.name}
        </Text>
        <View style={styles.villageMetaRow}>
          <ApexIcon
            name="mapPin"
            size={12}
            variant="filled"
            color={colors.brand.jadeGreen}
          />
          <Text style={styles.villageLoc} numberOfLines={1}>
            {village.district}, {village.province}
          </Text>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  villageCard: {
    backgroundColor: colors.surface.white,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    overflow: 'hidden',
  },
  villageImgWrap: {
    position: 'relative',
  },
  villageImg: {
    width: '100%',
    height: 112,
    backgroundColor: colors.surface.parchment,
  },
  saveFab: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 30,
    height: 30,
    borderRadius: radii.pill,
    backgroundColor: colors.overlay.floatingControl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  villageBody: {
    padding: 10,
  },
  villageName: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.brand.deepGreen,
  },
  villageMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },
  villageLoc: {
    fontSize: 12,
    color: colors.text.secondary,
    flex: 1,
  },
});
