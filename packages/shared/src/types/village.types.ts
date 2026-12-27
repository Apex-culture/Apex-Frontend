export type Region = 'Miền Bắc' | 'Miền Trung' | 'Miền Nam';

export type CraftCategory = 'Gốm' | 'Mộc' | 'Dệt' | 'Tranh' | 'Đá';

export type PublishStatus = 'DRAFT' | 'PUBLISHED';

export interface HistoricalMilestone {
  id: string;
  era: string;
  title: string;
  description: string;
}

export interface CraftStep {
  id: string;
  village_id: string;
  step_order: number;
  title: string;
  short_label: string;
  description: string;
  media_url: string;
  attribution_name: string;
  consent_verified: boolean;
}

export interface SourceCitation {
  id: string;
  title: string;
  publisher: string;
  year: number;
  url?: string;
}

export interface Village {
  id: string;
  slug: string;
  name: string;
  province: string;
  district: string;
  region: Region;
  category: CraftCategory;
  heritage_age: string;
  short_description: string;
  overview: string;
  cultural_meaning: string;
  hero_image: string;
  gallery: string[];
  lat: number;
  lng: number;
  estimated_cost?: string | null;
  suggested_duration?: string | null;
  /** Tọa độ tương đối trên bản đồ minh họa Việt Nam (0..100%) */
  map_pos: { x: number; y: number };
  pin_variant: 'jade' | 'gold';
  history_timeline: HistoricalMilestone[];
  craft_steps: CraftStep[];
  sources: SourceCitation[];
  status: PublishStatus;
  featured: boolean;
}
