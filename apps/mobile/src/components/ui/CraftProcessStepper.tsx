import React from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radii, type CraftStep } from '@apex/shared';

export function CraftProcessStepper({
  steps,
  onSelectStep,
}: {
  steps: CraftStep[];
  onSelectStep?: (step: CraftStep) => void;
}) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.stepperRow}
    >
      {steps.map((step, idx) => (
        <React.Fragment key={step.id}>
          <Pressable
            onPress={() => onSelectStep?.(step)}
            style={styles.stepCard}
          >
            <Image source={{ uri: step.media_url }} style={styles.stepImg} />
            <Text style={styles.stepLabel} numberOfLines={1}>
              {step.short_label}
            </Text>
          </Pressable>
          {idx < steps.length - 1 && (
            <Ionicons
              name="arrow-forward"
              size={16}
              color={colors.brand.jadeGreen}
              style={styles.stepArrow}
            />
          )}
        </React.Fragment>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  stepperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 4,
  },
  stepCard: {
    width: 92,
    alignItems: 'center',
  },
  stepImg: {
    width: 88,
    height: 76,
    borderRadius: radii.md,
    backgroundColor: colors.surface.parchment,
  },
  stepLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.brand.deepGreen,
    marginTop: 6,
    textAlign: 'center',
  },
  stepArrow: {
    marginBottom: 18,
  },
});
