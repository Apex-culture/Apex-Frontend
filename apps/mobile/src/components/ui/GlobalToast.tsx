import React, { useEffect, useRef } from 'react';
import { Animated, Platform, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radii } from '@apex/shared';
import { useMobileStore } from '@/services/MobileStoreContext';
import { SOFT_SHADOW } from './HeritageDecorations';

export function GlobalToast() {
  const { toast } = useMobileStore();
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(14)).current;

  useEffect(() => {
    if (!toast) {
      opacity.setValue(0);
      translateY.setValue(14);
      return;
    }

    opacity.setValue(0);
    translateY.setValue(14);
    const anim = Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 180,
        useNativeDriver: Platform.OS !== 'web',
      }),
      Animated.timing(translateY, {
        toValue: 0,
        duration: 180,
        useNativeDriver: Platform.OS !== 'web',
      }),
    ]);
    anim.start();

    return () => {
      anim.stop();
    };
  }, [toast, opacity, translateY]);

  if (!toast) return null;

  const isError = toast.tone === 'error';

  return (
    <View style={styles.overlay} pointerEvents="none">
      <Animated.View
        accessibilityLiveRegion="polite"
        style={[
          styles.pill,
          SOFT_SHADOW,
          isError && styles.pillError,
          { opacity, transform: [{ translateY }] },
        ]}
      >
        <Ionicons
          name={isError ? 'alert-circle' : 'checkmark-circle'}
          size={17}
          color={isError ? colors.surface.white : colors.brand.gold}
        />
        <Text style={styles.text} numberOfLines={2}>
          {toast.message}
        </Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 92,
    alignItems: 'center',
    zIndex: 9999,
  },
  pill: {
    maxWidth: 360,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: radii.pill,
    backgroundColor: colors.brand.deepGreen,
    borderWidth: 1,
    borderColor: 'rgba(214, 184, 90, 0.35)',
  },
  pillError: {
    backgroundColor: colors.semantic.error,
    borderColor: 'rgba(255, 255, 255, 0.25)',
  },
  text: {
    color: colors.surface.white,
    fontSize: 13,
    fontWeight: '600',
    lineHeight: 18,
    flexShrink: 1,
  },
});
