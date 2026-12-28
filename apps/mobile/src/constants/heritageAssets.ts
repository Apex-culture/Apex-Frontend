import type { ImageSourcePropType } from 'react-native';
import type { CraftCategory, Region } from '@apex/shared';

/**
 * Bản đồ tập trung toàn bộ tài nguyên hình ảnh & decor di sản tại assets/heritage/.
 * Mọi màn hình phải import từ file này thay vì require() rải rác.
 */
export const HERITAGE_ASSETS = {
  topClouds: require('../../assets/heritage/ai-top-clouds.jpg') as ImageSourcePropType,
  bottomWave: require('../../assets/heritage/ai-bottom-wave.jpg') as ImageSourcePropType,
  onboardingPottery: require('../../assets/heritage/ai-onboarding-pottery.jpg') as ImageSourcePropType,
  vietnamMap: require('../../assets/heritage/ai-vietnam-map.jpg') as ImageSourcePropType,
} as const;

export const CATEGORY_ASSETS: Record<CraftCategory, ImageSourcePropType> = {
  Gốm: require('../../assets/heritage/items/item-ceramic-vase.jpg') as ImageSourcePropType,
  Mộc: require('../../assets/heritage/items/item-woodcarving-chisel.jpg') as ImageSourcePropType,
  Dệt: require('../../assets/heritage/items/item-terracotta-silk.jpg') as ImageSourcePropType,
  Tranh: require('../../assets/heritage/items/item-woodblock-print.jpg') as ImageSourcePropType,
  Đá: require('../../assets/heritage/items/item-stone-sculpture.jpg') as ImageSourcePropType,
};

export const REGION_MAP_ASSETS: Record<Region, ImageSourcePropType> = {
  'Miền Bắc': require('../../assets/heritage/maps/map-region-north.jpg') as ImageSourcePropType,
  'Miền Trung': require('../../assets/heritage/maps/map-region-central.jpg') as ImageSourcePropType,
  'Miền Nam': require('../../assets/heritage/maps/map-region-south.jpg') as ImageSourcePropType,
};

export const PROVINCE_MAP_ASSETS: Record<string, ImageSourcePropType> = {
  'Hà Nội': require('../../assets/heritage/maps/map-province-hanoi.jpg') as ImageSourcePropType,
  'Bắc Ninh': require('../../assets/heritage/maps/map-province-bacninh.jpg') as ImageSourcePropType,
  'Đà Nẵng': require('../../assets/heritage/maps/map-province-danang.jpg') as ImageSourcePropType,
  'Quảng Nam': require('../../assets/heritage/maps/map-province-quangnam.jpg') as ImageSourcePropType,
  'Đồng Tháp': require('../../assets/heritage/maps/map-province-dongthap.jpg') as ImageSourcePropType,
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
