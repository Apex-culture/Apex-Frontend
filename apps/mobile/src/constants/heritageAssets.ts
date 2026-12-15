import type { ImageSourcePropType } from 'react-native';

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

export type HeritageAssetKey = keyof typeof HERITAGE_ASSETS;
