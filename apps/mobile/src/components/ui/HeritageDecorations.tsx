import React from 'react';
import {
  Image,
  Platform,
  StatusBar,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path, Polygon } from 'react-native-svg';
import { colors } from '@apex/shared';
import { HERITAGE_ASSETS } from '@/constants/heritageAssets';
import { useAppTheme } from '@/theme/useAppTheme';

const TOP_CLOUDS_IMG = HERITAGE_ASSETS.topClouds;
const BOTTOM_WAVE_IMG = HERITAGE_ASSETS.bottomWave;

/**
 * Font tiếng Việt chuẩn (Playfair Display + Noto Serif) — KHÔNG fallback sang Georgia
 * để tránh lỗi tách dấu tiếng Việt (như "gôˊm").
 */
export const SERIF_FONT = Platform.select({
  web: '"Playfair Display", "Noto Serif", "Times New Roman", serif',
  default: 'serif',
});

export const SANS_FONT = Platform.select({
  web: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
  ios: 'System',
  android: 'Roboto',
  default: undefined,
});

export const SOFT_SHADOW: ViewStyle = Platform.select({
  web: {
    boxShadow: '0 6px 20px rgba(24, 63, 50, 0.06)',
  } as ViewStyle,
  default: {
    shadowColor: '#183F32',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.07,
    shadowRadius: 12,
    elevation: 2,
  },
});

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

/**
 * Icon danh mục nghề thủ công (Gốm, Mộc, Dệt, Tranh) mảnh, mềm mại đúng bộ UI Kit
 */
export function CraftCategorySvg({
  category,
  color = colors.brand.jadeGreen,
}: {
  category: 'Gốm' | 'Mộc' | 'Dệt' | 'Tranh';
  color?: string;
}) {
  if (category === 'Gốm') {
    return (
      <Svg width={26} height={26} viewBox="0 0 32 32" fill="none">
        <Path
          d="M11 6H21L19.5 10.5C23 12.5 24.5 16 23.5 20.5C22.5 24 20 26 16 26C12 26 9.5 24 8.5 20.5C7.5 16 9 12.5 12.5 10.5L11 6Z"
          stroke={color}
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <Path
          d="M10 17.5C13 19.5 19 19.5 22 17.5"
          stroke={color}
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </Svg>
    );
  }
  if (category === 'Mộc') {
    return (
      <Svg width={26} height={26} viewBox="0 0 32 32" fill="none">
        <Path
          d="M8 24L22 10M18 7L25 14L22 17L15 10L18 7Z"
          stroke={color}
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Path
          d="M9 10L23 24M7 12L11 8"
          stroke={color}
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </Svg>
    );
  }
  if (category === 'Dệt') {
    return (
      <Svg width={26} height={26} viewBox="0 0 32 32" fill="none">
        <Path
          d="M7 8H25V24H7V8Z"
          stroke={color}
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <Path
          d="M12 8V24M16 8V24M20 8V24M7 14H25M7 19H25"
          stroke={color}
          strokeWidth="1.4"
        />
      </Svg>
    );
  }
  return (
    <Svg width={26} height={26} viewBox="0 0 32 32" fill="none">
      <Path
        d="M9 6H23V26H9V6Z"
        stroke={color}
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <Path
        d="M6 6H26M6 26H26"
        stroke={color}
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <Path
        d="M12 20L15.5 15L18.5 18.5L21 15.5"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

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
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const androidTopInset =
    Platform.OS === 'android'
      ? Math.max(insets.top, StatusBar.currentHeight ?? 0)
      : 0;

  return (
    <View
      style={[
        styles.outerBackdrop,
        {
          backgroundColor:
            Platform.OS === 'web' ? theme.webBackdrop : theme.surface,
        },
      ]}
    >
      <View
        style={[
          styles.phoneCanvas,
          {
            backgroundColor: theme.surface,
            paddingTop: androidTopInset,
          },
          style,
        ]}
      >
        {showTopClouds && !theme.isDark && <TopCloudsOverlay />}
        {children}
        {showBottomWaves && !theme.isDark && <BottomHeritageWaves />}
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
    ...(Platform.OS === 'web' ? { minHeight: 0 } : {}),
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
          minHeight: 0,
          borderRadius: 32,
          boxShadow: '0 18px 50px rgba(24, 63, 50, 0.14)',
        }
      : {}),
  },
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
