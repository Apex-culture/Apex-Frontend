import React, { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type ViewStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radii, type SearchSuggestionItem } from '@apex/shared';
import { ApexIcon } from './ApexIcon';
import { SOFT_SHADOW } from './HeritageDecorations';
import { TactilePressable } from './TactilePressable';

interface SearchAutocompleteBarProps {
  value: string;
  onChangeText: (text: string) => void;
  onSubmit: (query: string) => void;
  onClear: () => void;
  suggestions: SearchSuggestionItem[];
  onSelectSuggestion: (item: SearchSuggestionItem) => void;
  isLoading?: boolean;
  placeholder?: string;
  style?: ViewStyle;
}

export function SearchAutocompleteBar({
  value,
  onChangeText,
  onSubmit,
  onClear,
  suggestions,
  onSelectSuggestion,
  isLoading = false,
  placeholder = 'Tìm làng nghề, sản phẩm, tỉnh thành...',
  style,
}: SearchAutocompleteBarProps) {
  const [focused, setFocused] = useState(false);
  const showDropdown =
    focused && value.trim().length >= 2 && (suggestions.length > 0 || isLoading);

  return (
    <View style={[styles.wrapper, style]}>
      <View
        style={[
          styles.searchBox,
          SOFT_SHADOW,
          focused && styles.searchBoxFocused,
        ]}
      >
        <ApexIcon
          name="search"
          size={18}
          color={focused ? colors.brand.jadeGreen : colors.text.secondary}
        />
        <TextInput
          value={value}
          onChangeText={onChangeText}
          onFocus={() => setFocused(true)}
          onBlur={() => {
            setTimeout(() => setFocused(false), 180);
          }}
          onSubmitEditing={() => {
            setFocused(false);
            onSubmit(value);
          }}
          returnKeyType="search"
          placeholder={placeholder}
          placeholderTextColor={colors.text.secondary}
          style={styles.searchInput}
        />
        {isLoading && (
          <ActivityIndicator size="small" color={colors.brand.jadeGreen} />
        )}
        {value.length > 0 && (
          <TactilePressable
            onPress={() => {
              onChangeText('');
              onClear();
            }}
            hitSlop={8}
            scaleTo={0.9}
          >
            <Ionicons
              name="close-circle"
              size={18}
              color={colors.text.secondary}
            />
          </TactilePressable>
        )}
      </View>

      {showDropdown && (
        <View style={[styles.dropdown, SOFT_SHADOW]}>
          {suggestions.map((item, idx) => {
            const isVillage = item.type === 'village';
            return (
              <Pressable
                key={`${item.type}-${item.id}`}
                onPress={() => {
                  setFocused(false);
                  onSelectSuggestion(item);
                }}
                style={({ pressed }) => [
                  styles.suggestionRow,
                  idx < suggestions.length - 1 && styles.suggestionDivider,
                  pressed && { backgroundColor: colors.surface.parchment },
                ]}
              >
                <View
                  style={[
                    styles.typeBadge,
                    {
                      backgroundColor: isVillage
                        ? colors.surface.jadeTint
                        : colors.brand.goldSoft,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.typeBadgeText,
                      {
                        color: isVillage
                          ? colors.brand.jadeGreen
                          : colors.brand.deepGreen,
                      },
                    ]}
                  >
                    {isVillage ? 'Làng nghề' : 'Bài viết'}
                  </Text>
                </View>
                <View style={styles.suggestionTextWrap}>
                  <Text numberOfLines={1} style={styles.suggestionTitle}>
                    {item.title}
                  </Text>
                  {!!item.subtitle && (
                    <Text numberOfLines={1} style={styles.suggestionSub}>
                      {item.subtitle}
                    </Text>
                  )}
                </View>
                <Ionicons
                  name="arrow-forward"
                  size={15}
                  color={colors.brand.jadeGreen}
                />
              </Pressable>
            );
          })}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'relative',
    zIndex: 40,
  },
  searchBox: {
    height: 46,
    borderRadius: radii.pill,
    backgroundColor: colors.surface.white,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  searchBoxFocused: {
    borderColor: colors.brand.jadeGreen,
    borderWidth: 1.5,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: colors.text.primary,
    paddingVertical: 0,
  },
  dropdown: {
    marginTop: 6,
    borderRadius: radii.lg,
    backgroundColor: colors.surface.white,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    overflow: 'hidden',
  },
  suggestionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  suggestionDivider: {
    borderBottomWidth: 1,
    borderBottomColor: colors.border.subtle,
  },
  typeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radii.pill,
  },
  typeBadgeText: {
    fontSize: 11,
    fontWeight: '600',
  },
  suggestionTextWrap: {
    flex: 1,
  },
  suggestionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.brand.deepGreen,
  },
  suggestionSub: {
    fontSize: 12,
    color: colors.text.secondary,
    marginTop: 1,
  },
});
