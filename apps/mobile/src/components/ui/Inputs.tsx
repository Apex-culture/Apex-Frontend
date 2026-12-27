import React, { useState } from 'react';
import { StyleSheet, Text, TextInput, View, type ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radii } from '@apex/shared';
import { ApexIcon } from './ApexIcon';
import { SOFT_SHADOW } from './HeritageDecorations';
import { TactilePressable } from './TactilePressable';

export function SearchBar({
  value,
  onChangeText,
  placeholder = 'Tìm làng nghề, nghệ nhân...',
  onClear,
  showMic = false,
  onMicPress,
  style,
}: {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  onClear?: () => void;
  showMic?: boolean;
  onMicPress?: () => void;
  style?: ViewStyle;
}) {
  const [focused, setFocused] = useState(false);

  return (
    <View
      style={[
        styles.searchBox,
        SOFT_SHADOW,
        focused && styles.searchBoxFocused,
        style,
      ]}
    >
      <ApexIcon
        name="search"
        size={20}
        color={focused ? colors.brand.jadeGreen : '#4B5751'}
      />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        placeholder={placeholder}
        placeholderTextColor="#7A847E"
        style={styles.searchInput}
      />
      {value.length > 0 ? (
        <TactilePressable
          onPress={() => {
            onChangeText('');
            onClear?.();
          }}
          hitSlop={8}
          scaleTo={0.9}
        >
          <Ionicons
            name="close-circle"
            size={19}
            color={colors.text.secondary}
          />
        </TactilePressable>
      ) : showMic ? (
        <TactilePressable
          onPress={onMicPress}
          disabled={!onMicPress}
          hitSlop={8}
          scaleTo={0.9}
          accessibilityRole="button"
          accessibilityLabel="Tìm kiếm bằng giọng nói"
        >
          <Ionicons name="mic-outline" size={20} color="#4B5751" />
        </TactilePressable>
      ) : null}
    </View>
  );
}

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
    <TactilePressable
      onPress={onPress}
      scaleTo={0.95}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={[
        styles.chip,
        active ? styles.chipActive : styles.chipInactive,
        !active && SOFT_SHADOW,
      ]}
    >
      {active && <View style={styles.chipActiveDot} />}
      <Text
        style={[
          styles.chipText,
          active ? styles.chipTextActive : styles.chipTextInactive,
        ]}
      >
        {label}
      </Text>
    </TactilePressable>
  );
}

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
    <TactilePressable
      onPress={onPress}
      disabled={!onPress}
      scaleTo={0.95}
      style={[styles.locationChip, SOFT_SHADOW, style]}
    >
      <Text style={styles.locationChipText}>{label}</Text>
      <ApexIcon
        name="mapPin"
        size={14}
        variant="filled"
        color={colors.brand.gold}
      />
    </TactilePressable>
  );
}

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

/** Alias thống nhất với HeritagePillBadge để tránh trùng lặp style */
export function GoldTagBadge({
  label,
  icon = 'star',
}: {
  label: string;
  icon?: keyof typeof Ionicons.glyphMap;
}) {
  return (
    <View style={[styles.pillBadge, { backgroundColor: colors.brand.goldSoft }]}>
      <Ionicons name={icon} size={13} color={colors.semantic.warning} />
      <Text style={[styles.pillBadgeText, { color: colors.brand.deepGreen }]}>
        {label}
      </Text>
    </View>
  );
}

export function NotificationBellButton({
  count = 0,
  onPress,
  bare = false,
  style,
}: {
  count?: number;
  onPress: () => void;
  bare?: boolean;
  style?: ViewStyle;
}) {
  return (
    <TactilePressable
      onPress={onPress}
      scaleTo={0.92}
      accessibilityRole="button"
      accessibilityLabel={`Thông báo${count > 0 ? `, ${count} chưa đọc` : ''}`}
      style={[bare ? styles.bellBtnBare : [styles.bellBtn, SOFT_SHADOW], style]}
    >
      <ApexIcon name="bell" size={bare ? 24 : 20} color={colors.brand.deepGreen} />
      {count > 0 && (
        <View style={[styles.bellBadge, bare && styles.bellBadgeBare]}>
          <Text style={styles.bellBadgeText}>{count > 9 ? '9+' : count}</Text>
        </View>
      )}
    </TactilePressable>
  );
}

const styles = StyleSheet.create({
  searchBox: {
    height: 48,
    borderRadius: radii.pill,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: 'rgba(230, 222, 197, 0.5)',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    gap: 11,
  },
  searchBoxFocused: {
    borderColor: colors.brand.jadeGreen,
    backgroundColor: '#FFFFFF',
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: colors.text.primary,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 15,
    borderRadius: radii.pill,
    borderWidth: 1,
  },
  chipActive: {
    backgroundColor: colors.brand.jadeGreen,
    borderColor: colors.brand.jadeGreen,
  },
  chipInactive: {
    backgroundColor: colors.surface.white,
    borderColor: colors.border.subtle,
  },
  chipActiveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.brand.gold,
  },
  chipText: { fontSize: 13, fontWeight: '600' },
  chipTextActive: { color: colors.text.onPrimary },
  chipTextInactive: { color: colors.brand.deepGreen },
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
  pillBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: 'rgba(214, 184, 90, 0.35)',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: radii.pill,
    alignSelf: 'flex-start',
  },
  pillBadgeText: {
    fontSize: 12.5,
    fontWeight: '600',
  },
  bellBtn: {
    width: 42,
    height: 42,
    borderRadius: radii.pill,
    backgroundColor: colors.surface.white,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bellBtnBare: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bellBadge: {
    position: 'absolute',
    top: -2,
    right: -2,
    minWidth: 18,
    height: 18,
    borderRadius: radii.pill,
    backgroundColor: '#DC3535',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  bellBadgeBare: {
    top: 2,
    right: 1,
    minWidth: 20,
    height: 20,
    borderRadius: 10,
  },
  bellBadgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
});
