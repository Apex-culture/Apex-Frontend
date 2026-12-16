import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Polygon } from 'react-native-svg';
import { colors } from '@apex/shared';

/**
 * Huy hiệu Lục giác viền vàng mềm mại (đúng màn hình 7. Thành tích)
 */
export function HexagonFrame({
  unlocked = true,
  children,
}: {
  unlocked?: boolean;
  children: React.ReactNode;
}) {
  return (
    <View style={styles.hexWrap}>
      <Svg
        width={64}
        height={70}
        viewBox="0 0 64 70"
        style={StyleSheet.absoluteFill}
      >
        <Polygon
          points="32,4 59,18 59,52 32,66 5,52 5,18"
          fill={unlocked ? '#F6EBC9' : '#EFE9DA'}
          stroke={unlocked ? colors.brand.gold : '#D4CCB8'}
          strokeWidth="2"
          strokeLinejoin="round"
        />
      </Svg>
      <View style={styles.hexContent}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  hexWrap: {
    width: 64,
    height: 70,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hexContent: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
