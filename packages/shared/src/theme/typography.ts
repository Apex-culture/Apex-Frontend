export const typography = {
  fontFamily: {
    serif: 'Playfair Display',
    sans: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  },
  /**
   * Social-app readable mobile scale (Facebook / Instagram standard):
   * - Body reading: 15-16px
   * - Card & post titles: 17-18px
   * - Minimum readable metadata/caption: 13px (12px only for micro badges)
   */
  sizes: {
    display: { fontSize: 30, lineHeight: 38, fontWeight: '700' as const },
    h1: { fontSize: 26, lineHeight: 34, fontWeight: '700' as const },
    h2: { fontSize: 21, lineHeight: 28, fontWeight: '700' as const },
    h3: { fontSize: 17, lineHeight: 23, fontWeight: '700' as const },
    body: { fontSize: 16, lineHeight: 24, fontWeight: '400' as const },
    bodySm: { fontSize: 15, lineHeight: 21, fontWeight: '400' as const },
    button: { fontSize: 15, lineHeight: 20, fontWeight: '600' as const },
    label: { fontSize: 14, lineHeight: 19, fontWeight: '600' as const },
    caption: { fontSize: 13, lineHeight: 18, fontWeight: '500' as const },
    micro: { fontSize: 12, lineHeight: 16, fontWeight: '600' as const },
  },
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

export const radii = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  pill: 9999,
} as const;

export const BRAND_INFO = {
  name: 'Apex',
  englishSubtitle: 'Vietnamese Craft Villages',
  slogan: 'Trải nghiệm văn hóa Việt',
  tagline: 'Kết nối quá khứ, lan tỏa giá trị truyền thống',
  coreValues: ['Lưu giữ', 'Lan tỏa', 'Kết nối'] as const,
} as const;
