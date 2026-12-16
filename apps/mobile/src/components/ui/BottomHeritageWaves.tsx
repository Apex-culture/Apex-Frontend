import React from 'react';
import { Image, Platform, StyleSheet, View } from 'react-native';

const BOTTOM_WAVE_IMG = require('../../../assets/heritage/ai-bottom-wave.jpg');

/**
 * Ảnh mây vàng góc trái + sóng núi Ngọc bích góc phải do AI tạo, hòa nền #FAF6E9 mượt
 */
export function BottomHeritageWaves({ height = 96 }: { height?: number }) {
  return (
    <View pointerEvents="none" style={[styles.bottomWaves, { height }]}>
      <Image
        source={BOTTOM_WAVE_IMG}
        style={[
          styles.waveImg,
          Platform.OS === 'web' ? ({ mixBlendMode: 'multiply' } as any) : null,
        ]}
        resizeMode="cover"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  bottomWaves: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    zIndex: 0,
    overflow: 'hidden',
  },
  waveImg: {
    width: '100%',
    height: 210,
    position: 'absolute',
    bottom: 0,
    opacity: 0.96,
  },
});
