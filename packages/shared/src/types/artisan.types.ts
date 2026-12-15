import type { PublishStatus } from './village.types';

/**
 * Hồ sơ Nghệ nhân — BẮT BUỘC có attribution_name, village_id, consent_verified
 * Theo chuẩn craft-heritage-guardrails: chỉ hiển thị public khi
 * status === 'PUBLISHED' && consent_verified === true.
 */
export interface Artisan {
  id: string;
  village_id: string;
  village_name: string;
  attribution_name: string;
  honorific_title: string;
  years_of_craft: number;
  avatar_url: string;
  quote: string;
  bio: string;
  story_title: string;
  story_excerpt: string;
  video_url: string;
  video_duration: string;
  video_subtitle_preview: string;
  workshop_address: string;
  etiquette_notes: string[];
  consent_verified: boolean;
  consent_signed_date?: string;
  status: PublishStatus;
}
