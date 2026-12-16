import React from 'react';
import { Image, Platform, StyleSheet, View } from 'react-native';

const TOP_CLOUDS_IMG = require('../../../assets/heritage/ai-top-clouds.jpg');

/**
 * Ảnh mây truyền thống màu nước do AI tạo, hòa nền #FAF6E9 tự nhiên bằng multiply
 */
export function TopCloudsOverlay() {
  return (
    <View pointerEvents="none" style={styles.topClouds}>
      <Image
        source={TOP_CLOUDS_IMG}
        style={[
          styles.cloudImg,
          Platform.OS === 'web' ? ({ mixBlendMode: 'multiply' } as any) : null,
        ]}
        resizeMode="cover"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  topClouds: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 120,
    zIndex: 0,
    overflow: 'hidden',
  },
  cloudImg: {
    width: '100%',
    height: 220,
    position: 'absolute',
    top: 0,
    opacity: 0.92,
  },
});
