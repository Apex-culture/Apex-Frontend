import type { Region, Village } from '@apex/shared';

export type MapFilterRegion = 'Tất cả' | Region;

export interface MapCameraTarget {
  /** Tọa độ tâm theo % trên ảnh bản đồ (0..100) */
  xPercent: number;
  yPercent: number;
  scale: number;
}

export const REGION_CAMERA_TARGETS: Record<MapFilterRegion, MapCameraTarget> = {
  'Tất cả': { xPercent: 50, yPercent: 50, scale: 1 },
  'Miền Bắc': { xPercent: 46.5, yPercent: 20, scale: 2.2 },
  'Miền Trung': { xPercent: 61.5, yPercent: 51, scale: 2.2 },
  'Miền Nam': { xPercent: 50, yPercent: 80, scale: 2.2 },
};

const REGION_BOUNDS = {
  NORTH: {
    latMin: 20.0,
    latMax: 23.0,
    lngMin: 103.5,
    lngMax: 107.5,
    topMin: 12,
    topMax: 28,
    leftMin: 38,
    leftMax: 55,
  },
  CENTRAL: {
    latMin: 14.0,
    latMax: 18.0,
    lngMin: 106.5,
    lngMax: 109.5,
    topMin: 42,
    topMax: 60,
    leftMin: 55,
    leftMax: 68,
  },
  SOUTH: {
    latMin: 9.0,
    latMax: 11.5,
    lngMin: 104.5,
    lngMax: 107.5,
    topMin: 72,
    topMax: 88,
    leftMin: 42,
    leftMax: 58,
  },
} as const;

function clamp(val: number, min: number, max: number) {
  return Math.max(min, Math.min(max, val));
}

export function normalizeRegionKey(
  region?: string,
  lat?: number
): 'NORTH' | 'CENTRAL' | 'SOUTH' {
  const r = (region || '').trim().toUpperCase();
  if (r === 'NORTH' || r.includes('BẮC')) return 'NORTH';
  if (r === 'CENTRAL' || r.includes('TRUNG')) return 'CENTRAL';
  if (r === 'SOUTH' || r.includes('NAM')) return 'SOUTH';
  if (typeof lat === 'number') {
    if (lat >= 18.5) return 'NORTH';
    if (lat >= 12.5) return 'CENTRAL';
    return 'SOUTH';
  }
  return 'CENTRAL';
}

/**
 * Quy đổi tọa độ địa lý (lat, lng) + region sang tọa độ phần trăm (left %, top %)
 * khớp với 3 vùng Miền Bắc / Miền Trung / Miền Nam trên ảnh bản đồ Việt Nam.
 */
export function getVillagePercentCoords(village: Village): {
  left: number;
  top: number;
} {
  const key = normalizeRegionKey(village.region, village.lat);
  const b = REGION_BOUNDS[key];

  const hasGeo =
    typeof village.lat === 'number' &&
    typeof village.lng === 'number' &&
    village.lat !== 0 &&
    village.lng !== 0;

  if (!hasGeo) {
    const fallbackX = village.map_pos?.x ?? (b.leftMin + b.leftMax) / 2;
    const fallbackY = village.map_pos?.y ?? (b.topMin + b.topMax) / 2;
    return {
      left: clamp(fallbackX, b.leftMin, b.leftMax),
      top: clamp(fallbackY, b.topMin, b.topMax),
    };
  }

  const latRatio =
    (clamp(village.lat, b.latMin, b.latMax) - b.latMin) /
    (b.latMax - b.latMin);
  const lngRatio =
    (clamp(village.lng, b.lngMin, b.lngMax) - b.lngMin) /
    (b.lngMax - b.lngMin);

  // Vĩ độ càng cao (phía Bắc) -> top % càng nhỏ
  const top = b.topMax - latRatio * (b.topMax - b.topMin);
  const left = b.leftMin + lngRatio * (b.leftMax - b.leftMin);

  return { left, top };
}

export interface HeritageMapViewHandle {
  focusRegion: (region: MapFilterRegion) => void;
  focusVillage: (village: Village) => void;
}

export interface HeritageMapViewProps {
  villages: Village[];
  selectedVillageId: string | null;
  onSelectVillage: (village: Village) => void;
}
