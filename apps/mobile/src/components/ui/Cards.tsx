import React from 'react';
import { Image, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radii, type Village } from '@apex/shared';
import { ApexIcon } from './ApexIcon';
import { SOFT_SHADOW } from './HeritageDecorations';
import { TactilePressable } from './TactilePressable';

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
    <TactilePressable
      onPress={onPress}
      scaleTo={0.98}
      accessibilityRole="button"
      accessibilityLabel={`${title}, ${subtitle}`}
      style={[styles.listItem, SOFT_SHADOW, style]}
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
      <View style={styles.listChevronWrap}>
        <Ionicons
          name="chevron-forward"
          size={16}
          color={colors.brand.jadeGreen}
        />
      </View>
    </TactilePressable>
  );
}

export function CraftVillageCard({
  village,
  isSaved = false,
  onToggleSave,
  onPress,
  imageHeight = 112,
  stripPrefix = false,
  style,
}: {
  village: Village;
  isSaved?: boolean;
  onToggleSave?: () => void;
  onPress: () => void;
  imageHeight?: number;
  stripPrefix?: boolean;
  style?: ViewStyle;
}) {
  const rawName = stripPrefix
    ? village.name.replace(/^Làng\s+/i, '')
    : village.name;
  const displayName =
    rawName.charAt(0).toUpperCase() + rawName.slice(1);

  return (
    <TactilePressable
      onPress={onPress}
      scaleTo={0.97}
      accessibilityRole="button"
      accessibilityLabel={village.name}
      style={[styles.villageCard, SOFT_SHADOW, style]}
    >
      <View style={styles.villageImgWrap}>
        <Image
          source={{ uri: village.hero_image }}
          style={[styles.villageImg, { height: imageHeight }]}
        />
        <View style={styles.villageCatBadge}>
          <Text style={styles.villageCatText}>{village.category}</Text>
        </View>
        {onToggleSave && (
          <TactilePressable
            onPress={onToggleSave}
            hitSlop={8}
            scaleTo={0.85}
            accessibilityLabel={isSaved ? 'Bỏ lưu làng nghề' : 'Lưu làng nghề'}
            style={styles.saveFab}
          >
            <ApexIcon
              name="heart"
              size={15}
              variant={isSaved ? 'filled' : 'outline'}
              color={isSaved ? colors.semantic.error : colors.brand.jadeGreen}
            />
          </TactilePressable>
        )}
      </View>
      <View style={styles.villageBody}>
        <Text style={styles.villageName} numberOfLines={1}>
          {displayName}
        </Text>
        <View style={styles.villageFooterRow}>
          <View style={styles.villageMetaRow}>
            <ApexIcon
              name="mapPin"
              size={12}
              variant="filled"
              color={colors.brand.jadeGreen}
            />
            <Text style={styles.villageLoc} numberOfLines={1}>
              {village.province}
            </Text>
          </View>
          <View style={styles.villageArrowBtn}>
            <Ionicons
              name="arrow-forward"
              size={13}
              color={colors.brand.jadeGreen}
            />
          </View>
        </View>
      </View>
    </TactilePressable>
  );
}

export function QuizOptionCard({
  letter,
  label,
  state,
  onPress,
  disabled,
}: {
  letter: string;
  label: string;
  state: 'idle' | 'selected' | 'correct' | 'wrong';
  onPress: () => void;
  disabled?: boolean;
}) {
  const isHighlighted = state === 'selected' || state === 'correct';
  const isWrong = state === 'wrong';

  return (
    <TactilePressable
      onPress={onPress}
      disabled={disabled}
      scaleTo={0.975}
      accessibilityRole="button"
      accessibilityLabel={`${letter}. ${label}`}
      style={[
        styles.quizOption,
        SOFT_SHADOW,
        isHighlighted && styles.quizOptionActive,
        isWrong && styles.quizOptionWrong,
      ]}
    >
      <View
        style={[
          styles.quizLetterBadge,
          isHighlighted && styles.quizLetterBadgeActive,
          isWrong && styles.quizLetterBadgeWrong,
        ]}
      >
        <Text
          style={[
            styles.quizLetter,
            isHighlighted && { color: colors.brand.deepGreen },
            isWrong && { color: colors.surface.white },
          ]}
        >
          {letter}
        </Text>
      </View>
      <Text
        style={[
          styles.quizLabel,
          isHighlighted && { color: colors.text.onPrimary },
          isWrong && { color: colors.semantic.error },
        ]}
      >
        {label}
      </Text>
      {isHighlighted && (
        <Ionicons
          name="checkmark-circle"
          size={20}
          color={colors.text.onPrimary}
        />
      )}
      {isWrong && (
        <Ionicons name="close-circle" size={20} color={colors.semantic.error} />
      )}
    </TactilePressable>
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
  listTextWrap: { flex: 1 },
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
  listChevronWrap: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: colors.surface.jadeTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  villageCard: {
    backgroundColor: colors.surface.white,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    overflow: 'hidden',
  },
  villageImgWrap: { position: 'relative' },
  villageImg: {
    width: '100%',
    height: 112,
    backgroundColor: colors.surface.parchment,
  },
  villageCatBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radii.pill,
    backgroundColor: colors.overlay.floatingControl,
    borderWidth: 1,
    borderColor: 'rgba(230, 222, 197, 0.85)',
  },
  villageCatText: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.brand.deepGreen,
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
  villageBody: { padding: 11, gap: 6 },
  villageName: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.brand.deepGreen,
  },
  villageFooterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  villageMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    flex: 1,
  },
  villageLoc: {
    fontSize: 12,
    color: colors.text.secondary,
    flex: 1,
  },
  villageArrowBtn: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: colors.surface.jadeTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quizOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.surface.white,
    borderWidth: 1.25,
    borderColor: colors.border.subtle,
    borderBottomWidth: 2.5,
    borderRadius: radii.md,
    paddingHorizontal: 14,
    paddingVertical: 13,
  },
  quizOptionActive: {
    backgroundColor: colors.brand.jadeGreen,
    borderColor: colors.brand.jadeGreen,
    borderBottomColor: '#0E4232',
  },
  quizOptionWrong: {
    backgroundColor: colors.semantic.errorBg,
    borderColor: colors.semantic.error,
    borderBottomColor: '#992B20',
  },
  quizLetterBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.surface.parchment,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quizLetterBadgeActive: { backgroundColor: colors.brand.gold },
  quizLetterBadgeWrong: { backgroundColor: colors.semantic.error },
  quizLetter: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.brand.deepGreen,
  },
  quizLabel: {
    flex: 1,
    fontSize: 15,
    fontWeight: '500',
    color: colors.text.primary,
  },
});
