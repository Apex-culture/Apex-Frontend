import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import { colors } from '@apex/shared';

export function HeritageLoader({
  size = 'md',
  color = colors.brand.jadeGreen,
  accentColor = colors.brand.gold,
}: {
  size?: 'sm' | 'md' | 'lg';
  color?: string;
  accentColor?: string;
}) {
  const dot1 = useRef(new Animated.Value(0.35)).current;
  const dot2 = useRef(new Animated.Value(0.35)).current;
  const dot3 = useRef(new Animated.Value(0.35)).current;

  useEffect(() => {
    const createPulse = (val: Animated.Value, delay: number) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(val, {
            toValue: 1,
            duration: 360,
            easing: Easing.out(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(val, {
            toValue: 0.35,
            duration: 360,
            easing: Easing.in(Easing.ease),
            useNativeDriver: true,
          }),
        ])
      );

    const a1 = createPulse(dot1, 0);
    const a2 = createPulse(dot2, 160);
    const a3 = createPulse(dot3, 320);
    a1.start();
    a2.start();
    a3.start();
    return () => {
      a1.stop();
      a2.stop();
      a3.stop();
    };
  }, [dot1, dot2, dot3]);

  const dotSize = size === 'sm' ? 6 : size === 'lg' ? 11 : 8;
  const gap = size === 'sm' ? 5 : size === 'lg' ? 9 : 7;

  return (
    <View style={[styles.loaderRow, { gap }]}>
      {[dot1, dot2, dot3].map((anim, i) => (
        <Animated.View
          key={i}
          style={{
            width: dotSize,
            height: dotSize,
            borderRadius: dotSize / 2,
            backgroundColor: i === 1 ? accentColor : color,
            opacity: anim,
            transform: [
              {
                scale: anim.interpolate({
                  inputRange: [0.35, 1],
                  outputRange: [0.8, 1.2],
                }),
              },
            ],
          }}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  loaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
  },
});
