/**
 * Hệ thống phân tầng & vùng an toàn (Anti-Clutter Layering Rules) theo DESIGN.md
 */
export const layout = {
  screenPadding: 16,
  sectionGap: 20,
  cardPadding: 14,
  bottomWaveSafePadding: 108,
  tabBarHeight: 68,
  zIndex: {
    canvas: 0,
    decor: 1,
    content: 10,
    floating: 20,
    modal: 30,
  },
  decorOpacity: {
    topClouds: 0.88,
    bottomWave: 0.9,
    subtleBackdrop: 0.55,
  },
} as const;

export type ApexLayout = typeof layout;
