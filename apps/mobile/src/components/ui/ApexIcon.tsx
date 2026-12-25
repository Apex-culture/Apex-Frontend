import React from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';
import Svg, { Circle, Line, Path, Polyline, Rect } from 'react-native-svg';
import { colors, radii } from '@apex/shared';
import { SOFT_SHADOW } from './HeritageDecorations';

export type ApexIconName =
  | 'home'
  | 'mapPin'
  | 'search'
  | 'bell'
  | 'heart'
  | 'bookOpen'
  | 'trophy'
  | 'playBadge'
  | 'camera'
  | 'user'
  | 'settings'
  | 'calendar'
  | 'helpCircle'
  | 'share'
  | 'bookmark'
  | 'star';

export interface ApexIconProps {
  name: ApexIconName;
  size?: number;
  color?: string;
  variant?: 'outline' | 'filled';
  /** Hiển thị trong ô vuông bo góc #FFFDF5 đổ bóng mềm đúng UI Kit */
  tile?: boolean;
  tileSize?: number;
  style?: ViewStyle;
}

/**
 * Bộ 15 Icon chuẩn hệ thống Apex (Outline & Filled) theo DESIGN.md
 * - Mặc định dùng Deep Jade (#17634B) / Forest (#183F32)
 * - Riêng `trophy` và `star` mặc định dùng Warm Gold (#D6B85A)
 */
export function ApexIcon({
  name,
  size = 22,
  color,
  variant = 'outline',
  tile = false,
  tileSize = 44,
  style,
}: ApexIconProps) {
  const resolvedColor =
    color ??
    (name === 'trophy' || name === 'star' ? colors.brand.gold : colors.brand.jadeGreen);
  const isFilled = variant === 'filled';
  const strokeWidth = 1.9;

  const renderSvg = () => {
    switch (name) {
      case 'home':
        return (
          <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
            <Path
              d="M3.5 10.5L12 3.5L20.5 10.5V19.5C20.5 20.05 20.05 20.5 19.5 20.5H14.5V14.5H9.5V20.5H4.5C3.95 20.5 3.5 20.05 3.5 19.5V10.5Z"
              fill={isFilled ? resolvedColor : 'none'}
              stroke={resolvedColor}
              strokeWidth={strokeWidth}
              strokeLinejoin="round"
            />
          </Svg>
        );
      case 'mapPin':
        return (
          <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
            {isFilled ? (
              <Path
                d="M12 21C15.5 17.4 18.5 14.18 18.5 10.2C18.5 6.5 15.6 3.5 12 3.5C8.4 3.5 5.5 6.5 5.5 10.2C5.5 14.18 8.5 17.4 12 21ZM14.8 10A2.8 2.8 0 1 1 9.2 10A2.8 2.8 0 1 1 14.8 10Z"
                fill={resolvedColor}
                fillRule="evenodd"
                clipRule="evenodd"
                stroke={resolvedColor}
                strokeWidth={1.2}
                strokeLinejoin="round"
              />
            ) : (
              <>
                <Path
                  d="M12 21C15.5 17.4 18.5 14.18 18.5 10.2C18.5 6.5 15.6 3.5 12 3.5C8.4 3.5 5.5 6.5 5.5 10.2C5.5 14.18 8.5 17.4 12 21Z"
                  stroke={resolvedColor}
                  strokeWidth={strokeWidth}
                  strokeLinejoin="round"
                />
                <Circle
                  cx="12"
                  cy="10"
                  r="2.7"
                  stroke={resolvedColor}
                  strokeWidth={strokeWidth}
                />
              </>
            )}
          </Svg>
        );
      case 'search':
        return (
          <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
            <Circle
              cx="11"
              cy="11"
              r="6.5"
              stroke={resolvedColor}
              strokeWidth={strokeWidth}
            />
            <Line
              x1="15.8"
              y1="15.8"
              x2="20.5"
              y2="20.5"
              stroke={resolvedColor}
              strokeWidth={strokeWidth}
              strokeLinecap="round"
            />
          </Svg>
        );
      case 'bell':
        return (
          <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
            <Path
              d="M18 15V10.5C18 7.19 15.31 4.5 12 4.5C8.69 4.5 6 7.19 6 10.5V15L4 17.5H20L18 15Z"
              fill={isFilled ? resolvedColor : 'none'}
              stroke={resolvedColor}
              strokeWidth={strokeWidth}
              strokeLinejoin="round"
            />
            <Path
              d="M10 18.5C10.4 19.6 11.15 20.2 12 20.2C12.85 20.2 13.6 19.6 14 18.5"
              stroke={resolvedColor}
              strokeWidth={strokeWidth}
              strokeLinecap="round"
            />
          </Svg>
        );
      case 'heart':
        return (
          <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
            <Path
              d="M12 20.2C12 20.2 4 15.2 4 9.5C4 6.8 6.1 4.8 8.7 4.8C10.2 4.8 11.4 5.6 12 6.8C12.6 5.6 13.8 4.8 15.3 4.8C17.9 4.8 20 6.8 20 9.5C20 15.2 12 20.2 12 20.2Z"
              fill={isFilled ? resolvedColor : 'none'}
              stroke={resolvedColor}
              strokeWidth={strokeWidth}
              strokeLinejoin="round"
            />
          </Svg>
        );
      case 'bookOpen':
        return (
          <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
            <Path
              d="M3.5 6.5C3.5 5.67 4.17 5 5 5H9.5C10.88 5 12 6.12 12 7.5V19C12 17.9 11.1 17 10 17H4.5C3.95 17 3.5 16.55 3.5 16V6.5Z"
              fill={isFilled ? resolvedColor : 'none'}
              stroke={resolvedColor}
              strokeWidth={strokeWidth}
              strokeLinejoin="round"
            />
            <Path
              d="M20.5 6.5C20.5 5.67 19.83 5 19 5H14.5C13.12 5 12 6.12 12 7.5V19C12 17.9 12.9 17 14 17H19.5C20.05 17 20.5 16.55 20.5 16V6.5Z"
              fill={isFilled ? resolvedColor : 'none'}
              stroke={resolvedColor}
              strokeWidth={strokeWidth}
              strokeLinejoin="round"
            />
          </Svg>
        );
      case 'trophy':
        return (
          <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
            <Path
              d="M7 4.5H17V10.5C17 13.26 14.76 15.5 12 15.5C9.24 15.5 7 13.26 7 10.5V4.5Z"
              fill={isFilled ? resolvedColor : 'none'}
              stroke={resolvedColor}
              strokeWidth={strokeWidth}
              strokeLinejoin="round"
            />
            <Path
              d="M7 6.5H4.5C4.5 9.2 5.6 11 7 11.5M17 6.5H19.5C19.5 9.2 18.4 11 17 11.5"
              stroke={resolvedColor}
              strokeWidth={strokeWidth}
              strokeLinecap="round"
            />
            <Path
              d="M12 15.5V19.5M8.5 19.5H15.5"
              stroke={resolvedColor}
              strokeWidth={strokeWidth}
              strokeLinecap="round"
            />
          </Svg>
        );
      case 'playBadge':
        return (
          <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
            <Circle
              cx="12"
              cy="12"
              r="8.5"
              fill={isFilled ? resolvedColor : 'none'}
              stroke={resolvedColor}
              strokeWidth={strokeWidth}
            />
            <Path
              d="M10 8.8L15.8 12L10 15.2V8.8Z"
              fill={isFilled ? colors.surface.white : resolvedColor}
            />
          </Svg>
        );
      case 'camera':
        return (
          <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
            <Path
              d="M4 8.5C4 7.67 4.67 7 5.5 7H8L9.5 5H14.5L16 7H18.5C19.33 7 20 7.67 20 8.5V17.5C20 18.33 19.33 19 18.5 19H5.5C4.67 19 4 18.33 4 17.5V8.5Z"
              fill={isFilled ? resolvedColor : 'none'}
              stroke={resolvedColor}
              strokeWidth={strokeWidth}
              strokeLinejoin="round"
            />
            <Circle
              cx="12"
              cy="13"
              r="3"
              stroke={isFilled ? colors.surface.white : resolvedColor}
              strokeWidth={strokeWidth}
            />
          </Svg>
        );
      case 'user':
        return (
          <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
            <Circle
              cx="12"
              cy="8"
              r="3.8"
              fill={isFilled ? resolvedColor : 'none'}
              stroke={resolvedColor}
              strokeWidth={strokeWidth}
            />
            <Path
              d="M5 19.5C5.6 16.2 8.4 14.2 12 14.2C15.6 14.2 18.4 16.2 19 19.5"
              fill={isFilled ? resolvedColor : 'none'}
              stroke={resolvedColor}
              strokeWidth={strokeWidth}
              strokeLinecap="round"
            />
          </Svg>
        );
      case 'settings':
        return (
          <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
            <Circle
              cx="12"
              cy="12"
              r="3"
              stroke={resolvedColor}
              strokeWidth={strokeWidth}
            />
            <Path
              d="M19.4 15A1.65 1.65 0 0 0 19.73 16.82L19.79 16.88A2 2 0 1 1 16.96 19.71L16.9 19.65A1.65 1.65 0 0 0 15.08 19.32A1.65 1.65 0 0 0 14.08 20.83V21A2 2 0 1 1 10.08 21V20.91A1.65 1.65 0 0 0 9 19.4A1.65 1.65 0 0 0 7.18 19.73L7.12 19.79A2 2 0 1 1 4.29 16.96L4.35 16.9A1.65 1.65 0 0 0 4.68 15.08A1.65 1.65 0 0 0 3.17 14.08H3A2 2 0 1 1 3 10.08H3.09A1.65 1.65 0 0 0 4.6 9A1.65 1.65 0 0 0 4.27 7.18L4.21 7.12A2 2 0 1 1 7.04 4.29L7.1 4.35A1.65 1.65 0 0 0 8.92 4.68H9A1.65 1.65 0 0 0 10 3.17V3A2 2 0 1 1 14 3V3.09A1.65 1.65 0 0 0 15 4.6A1.65 1.65 0 0 0 16.82 4.27L16.88 4.21A2 2 0 1 1 19.71 7.04L19.65 7.1A1.65 1.65 0 0 0 19.32 8.92V9A1.65 1.65 0 0 0 20.83 10H21A2 2 0 1 1 21 14H20.91A1.65 1.65 0 0 0 19.4 15Z"
              stroke={resolvedColor}
              strokeWidth={strokeWidth}
              strokeLinejoin="round"
            />
          </Svg>
        );
      case 'calendar':
        return (
          <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
            <Rect
              x="4"
              y="5.5"
              width="16"
              height="14.5"
              rx="2.5"
              stroke={resolvedColor}
              strokeWidth={strokeWidth}
            />
            <Line
              x1="4"
              y1="10"
              x2="20"
              y2="10"
              stroke={resolvedColor}
              strokeWidth={strokeWidth}
            />
            <Line
              x1="8.5"
              y1="3.5"
              x2="8.5"
              y2="7"
              stroke={resolvedColor}
              strokeWidth={strokeWidth}
              strokeLinecap="round"
            />
            <Line
              x1="15.5"
              y1="3.5"
              x2="15.5"
              y2="7"
              stroke={resolvedColor}
              strokeWidth={strokeWidth}
              strokeLinecap="round"
            />
          </Svg>
        );
      case 'helpCircle':
        return (
          <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
            <Circle
              cx="12"
              cy="12"
              r="8.5"
              fill={isFilled ? resolvedColor : 'none'}
              stroke={resolvedColor}
              strokeWidth={strokeWidth}
            />
            <Path
              d="M9.6 9.5C9.9 8.2 10.9 7.5 12.1 7.5C13.5 7.5 14.5 8.3 14.5 9.5C14.5 10.6 13.7 11.2 12.7 11.7C12.2 12 12 12.3 12 13"
              stroke={isFilled ? colors.surface.white : resolvedColor}
              strokeWidth={strokeWidth}
              strokeLinecap="round"
            />
            <Circle
              cx="12"
              cy="16.2"
              r="0.9"
              fill={isFilled ? colors.surface.white : resolvedColor}
            />
          </Svg>
        );
      case 'share':
        return (
          <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
            <Circle
              cx="17.5"
              cy="6"
              r="2.4"
              fill={isFilled ? resolvedColor : 'none'}
              stroke={resolvedColor}
              strokeWidth={strokeWidth}
            />
            <Circle
              cx="6.5"
              cy="12"
              r="2.4"
              fill={isFilled ? resolvedColor : 'none'}
              stroke={resolvedColor}
              strokeWidth={strokeWidth}
            />
            <Circle
              cx="17.5"
              cy="18"
              r="2.4"
              fill={isFilled ? resolvedColor : 'none'}
              stroke={resolvedColor}
              strokeWidth={strokeWidth}
            />
            <Polyline
              points="15.3,7.2 8.7,10.8"
              stroke={resolvedColor}
              strokeWidth={strokeWidth}
              strokeLinecap="round"
            />
            <Polyline
              points="8.7,13.2 15.3,16.8"
              stroke={resolvedColor}
              strokeWidth={strokeWidth}
              strokeLinecap="round"
            />
          </Svg>
        );
      case 'bookmark':
        return (
          <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
            <Path
              d="M6.5 4.5C6.5 3.95 6.95 3.5 7.5 3.5H16.5C17.05 3.5 17.5 3.95 17.5 4.5V20.5L12 16.5L6.5 20.5V4.5Z"
              fill={isFilled ? resolvedColor : 'none'}
              stroke={resolvedColor}
              strokeWidth={strokeWidth}
              strokeLinejoin="round"
            />
          </Svg>
        );
      case 'star':
        return (
          <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
            <Path
              d="M12 3.6L14.55 8.78L20.25 9.6L16.12 13.62L17.1 19.3L12 16.62L6.9 19.3L7.88 13.62L3.75 9.6L9.45 8.78L12 3.6Z"
              fill={isFilled ? resolvedColor : 'none'}
              stroke={resolvedColor}
              strokeWidth={strokeWidth}
              strokeLinejoin="round"
            />
          </Svg>
        );
    }
  };

  if (!tile) {
    return <View style={style}>{renderSvg()}</View>;
  }

  return (
    <View
      style={[styles.tile, SOFT_SHADOW, { width: tileSize, height: tileSize }, style]}
    >
      {renderSvg()}
    </View>
  );
}

const styles = StyleSheet.create({
  tile: {
    borderRadius: radii.md,
    backgroundColor: colors.surface.white,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
