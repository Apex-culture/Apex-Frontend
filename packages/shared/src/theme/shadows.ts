/**
 * Hệ thống đổ bóng ấm (Warm Forest Shadow) chuẩn Apex — KHÔNG dùng đen thuần #000000
 */
export const shadows = {
  soft: {
    web: '0 6px 20px rgba(24, 63, 50, 0.06)',
    native: {
      shadowColor: '#183F32',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.07,
      shadowRadius: 12,
      elevation: 2,
    },
  },
  card: {
    web: '0 8px 24px rgba(24, 63, 50, 0.08)',
    native: {
      shadowColor: '#183F32',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.09,
      shadowRadius: 14,
      elevation: 3,
    },
  },
  floating: {
    web: '0 10px 28px rgba(24, 63, 50, 0.14)',
    native: {
      shadowColor: '#183F32',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.14,
      shadowRadius: 18,
      elevation: 6,
    },
  },
} as const;

export type ApexShadows = typeof shadows;
