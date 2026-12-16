import { Platform, type ViewStyle } from 'react-native';

/**
 * Font tiếng Việt chuẩn (Playfair Display + Noto Serif) — KHÔNG fallback sang Georgia
 * để tránh lỗi tách dấu tiếng Việt (như "gôˊm").
 */
export const SERIF_FONT = Platform.select({
  web: '"Playfair Display", "Noto Serif", "Times New Roman", serif',
  default: 'serif',
});

export const SANS_FONT = Platform.select({
  web: '"Inter", -apple-system, BlinkMacSystemFont, sans-serif',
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
