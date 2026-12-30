import { Platform, useWindowDimensions } from 'react-native';

export interface ResponsiveMetrics {
  width: number;
  height: number;
  isSmallPhone: boolean;
  isTablet: boolean;
  isWideWeb: boolean;
  /** Số cột cho lưới thẻ làng nghề (2 trên điện thoại, 3 trên tablet, 4 trên web rộng) */
  gridColumns: number;
  /** Khoảng cách lề ngang chuẩn */
  screenPadding: number;
  /** Chiều rộng tối đa nội dung trên tablet/web */
  maxContentWidth: number;
  /** Chiều rộng tính toán cho mỗi card trong grid */
  getGridItemWidth: (gap?: number, horizontalPadding?: number) => number;
}

export function useResponsive(): ResponsiveMetrics {
  const { width: windowWidth, height } = useWindowDimensions();
  // Mobile app renders inside HeritageMobileCanvas (maxWidth: 410) on Web.
  const width = Platform.OS === 'web' ? Math.min(windowWidth, 410) : windowWidth;

  const isSmallPhone = width < 360;
  const isTablet = width >= 600;
  const isWideWeb = false;

  const gridColumns = isTablet ? 3 : 2;
  const screenPadding = isSmallPhone ? 14 : isTablet ? 24 : 18;
  const maxContentWidth = Platform.OS === 'web' ? 410 : isTablet ? 760 : 480;

  const getGridItemWidth = (gap = 12, horizontalPadding = screenPadding) => {
    const effectiveWidth = Math.min(width, maxContentWidth);
    const available =
      effectiveWidth - horizontalPadding * 2 - gap * (gridColumns - 1) - 2;
    return Math.floor(available / gridColumns);
  };

  return {
    width,
    height,
    isSmallPhone,
    isTablet,
    isWideWeb,
    gridColumns,
    screenPadding,
    maxContentWidth,
    getGridItemWidth,
  };
}
