import React from 'react';
import { Platform, StyleSheet, View, type ViewStyle } from 'react-native';
import { colors } from '@apex/shared';
import { TopCloudsOverlay } from './TopCloudsOverlay';
import { BottomHeritageWaves } from './BottomHeritageWaves';

/**
 * Khung màn hình Mobile bo tròn mềm mại chuẩn tỷ lệ 390x844 trên Web
 */
export function HeritageMobileCanvas({
  children,
  showTopClouds = true,
  showBottomWaves = false,
  style,
}: {
  children: React.ReactNode;
  showTopClouds?: boolean;
  showBottomWaves?: boolean;
  style?: ViewStyle;
}) {
  return (
    <View style={styles.outerBackdrop}>
      <View style={[styles.phoneCanvas, style]}>
        {showTopClouds && <TopCloudsOverlay />}
        {children}
        {showBottomWaves && <BottomHeritageWaves />}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outerBackdrop: {
    flex: 1,
    backgroundColor: Platform.OS === 'web' ? '#EDE6D3' : colors.surface.cream,
    alignItems: 'center',
    paddingVertical: Platform.OS === 'web' ? 10 : 0,
  },
  phoneCanvas: {
    flex: 1,
    width: '100%',
    maxWidth: 410,
    backgroundColor: colors.surface.cream,
    overflow: 'hidden',
    position: 'relative',
    ...(Platform.OS === 'web'
      ? {
          borderRadius: 32,
          boxShadow: '0 18px 50px rgba(24, 63, 50, 0.14)',
        }
      : {}),
  },
});
