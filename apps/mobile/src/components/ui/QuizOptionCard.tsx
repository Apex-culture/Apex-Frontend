import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radii } from '@apex/shared';
import { SOFT_SHADOW } from './theme';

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
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.quizOption,
        SOFT_SHADOW,
        isHighlighted && styles.quizOptionActive,
        isWrong && styles.quizOptionWrong,
        pressed && !disabled ? { opacity: 0.9 } : null,
      ]}
    >
      <Text
        style={[
          styles.quizLetter,
          isHighlighted && { color: colors.text.onPrimary },
          isWrong && { color: colors.semantic.error },
        ]}
      >
        {letter}
      </Text>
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
    </Pressable>
  );
}

const styles = StyleSheet.create({
  quizOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.surface.white,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    borderRadius: radii.md,
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  quizOptionActive: {
    backgroundColor: colors.brand.jadeGreen,
    borderColor: colors.brand.jadeGreen,
  },
  quizOptionWrong: {
    backgroundColor: colors.semantic.errorBg,
    borderColor: colors.semantic.error,
  },
  quizLetter: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.brand.deepGreen,
    width: 20,
  },
  quizLabel: {
    flex: 1,
    fontSize: 15,
    fontWeight: '500',
    color: colors.text.primary,
  },
});
