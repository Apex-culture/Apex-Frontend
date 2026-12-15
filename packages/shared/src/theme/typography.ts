export const typography = {
  fontFamily: {
    serif: 'Playfair Display',
    sans: 'Inter',
  },
  sizes: {
    display: { fontSize: 28, lineHeight: 36, fontWeight: '700' as const },
    h1: { fontSize: 24, lineHeight: 32, fontWeight: '700' as const },
    h2: { fontSize: 20, lineHeight: 28, fontWeight: '600' as const },
    h3: { fontSize: 17, lineHeight: 24, fontWeight: '600' as const },
    body: { fontSize: 15, lineHeight: 22, fontWeight: '400' as const },
    bodySm: { fontSize: 14, lineHeight: 20, fontWeight: '400' as const },
    button: { fontSize: 15, lineHeight: 20, fontWeight: '600' as const },
    label: { fontSize: 13, lineHeight: 18, fontWeight: '500' as const },
    caption: { fontSize: 12, lineHeight: 16, fontWeight: '400' as const },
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
