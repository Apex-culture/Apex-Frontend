import type { ImageSourcePropType } from 'react-native';
import type { CraftCategory, Region } from '@apex/shared';

/**
 * Bản đồ tập trung toàn bộ tài nguyên hình ảnh & decor di sản tại assets/heritage/.
 * Mọi màn hình phải import từ file này thay vì require() rải rác.
 */
export const HERITAGE_ASSETS = {
  topClouds: {
    uri: 'https://res.cloudinary.com/czu1wgln/image/upload/v1798599286/apex/heritage/ai-top-clouds.jpg',
  } as ImageSourcePropType,
  bottomWave: {
    uri: 'https://res.cloudinary.com/czu1wgln/image/upload/v1798599283/apex/heritage/ai-bottom-wave.jpg',
  } as ImageSourcePropType,
  onboardingPottery: {
    uri: 'https://res.cloudinary.com/czu1wgln/image/upload/v1798599285/apex/heritage/ai-onboarding-pottery.jpg',
  } as ImageSourcePropType,
  vietnamMap: {
    uri: 'https://res.cloudinary.com/czu1wgln/image/upload/v1798599287/apex/heritage/ai-vietnam-map.jpg',
  } as ImageSourcePropType,
} as const;

export const CATEGORY_ASSETS: Record<CraftCategory, ImageSourcePropType> = {
  Gốm: {
    uri: 'https://res.cloudinary.com/czu1wgln/image/upload/v1798599296/apex/heritage/items/item-ceramic-vase.jpg',
  },
  Mộc: {
    uri: 'https://res.cloudinary.com/czu1wgln/image/upload/v1798599312/apex/heritage/items/item-woodcarving-chisel.jpg',
  },
  Dệt: {
    uri: 'https://res.cloudinary.com/czu1wgln/image/upload/v1798599309/apex/heritage/items/item-terracotta-silk.jpg',
  },
  Tranh: {
    uri: 'https://res.cloudinary.com/czu1wgln/image/upload/v1798599311/apex/heritage/items/item-woodblock-print.jpg',
  },
  Đá: {
    uri: 'https://res.cloudinary.com/czu1wgln/image/upload/v1798599307/apex/heritage/items/item-stone-sculpture.jpg',
  },
};

export const REGION_MAP_ASSETS: Record<Region, ImageSourcePropType> = {
  'Miền Bắc': {
    uri: 'https://res.cloudinary.com/czu1wgln/image/upload/v1798599322/apex/heritage/maps/map-region-north.jpg',
  },
  'Miền Trung': {
    uri: 'https://res.cloudinary.com/czu1wgln/image/upload/v1798599320/apex/heritage/maps/map-region-central.jpg',
  },
  'Miền Nam': {
    uri: 'https://res.cloudinary.com/czu1wgln/image/upload/v1798599323/apex/heritage/maps/map-region-south.jpg',
  },
};

export const PROVINCE_MAP_ASSETS: Record<string, ImageSourcePropType> = {
  'Hà Nội': {
    uri: 'https://res.cloudinary.com/czu1wgln/image/upload/v1798599318/apex/heritage/maps/map-province-hanoi.jpg',
  },
  'Bắc Ninh': {
    uri: 'https://res.cloudinary.com/czu1wgln/image/upload/v1798599313/apex/heritage/maps/map-province-bacninh.jpg',
  },
  'Đà Nẵng': {
    uri: 'https://res.cloudinary.com/czu1wgln/image/upload/v1798599315/apex/heritage/maps/map-province-danang.jpg',
  },
  'Quảng Nam': {
    uri: 'https://res.cloudinary.com/czu1wgln/image/upload/v1798599319/apex/heritage/maps/map-province-quangnam.jpg',
  },
  'Đồng Tháp': {
    uri: 'https://res.cloudinary.com/czu1wgln/image/upload/v1798599316/apex/heritage/maps/map-province-dongthap.jpg',
  },
};

export function normalizeProvinceName(name?: string | null): string {
  if (!name) return '';
  return name
    .trim()
    .replace(/^(Thành phố|TP\.?|Tỉnh)\s+/i, '')
    .replace(/\s+/g, ' ');
}

export function resolveProvinceMapAsset(
  province?: string | null
): ImageSourcePropType | null {
  if (!province) return null;
  if (PROVINCE_MAP_ASSETS[province]) return PROVINCE_MAP_ASSETS[province];
  const normalized = normalizeProvinceName(province).toLowerCase();
  const matchedKey = Object.keys(PROVINCE_MAP_ASSETS).find(
    (key) => normalizeProvinceName(key).toLowerCase() === normalized
  );
  return matchedKey ? PROVINCE_MAP_ASSETS[matchedKey] : null;
}

export type HeritageAssetKey = keyof typeof HERITAGE_ASSETS;
