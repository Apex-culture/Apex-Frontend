export type UiDemoState = 'loaded' | 'loading' | 'empty' | 'error';

export type UserRole = 'guest' | 'explorer' | 'teacher' | 'contributor' | 'admin';

export type ArtisanTickStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export type ArtisanProofType =
  | 'WORKSHOP_PHOTO'
  | 'CERTIFICATE'
  | 'BUSINESS_LICENSE';

export interface UserProfile {
  id: string;
  name: string;
  handle: string;
  email: string;
  phone_number?: string | null;
  role: UserRole;
  avatar_initials: string;
  avatar_url?: string | null;
  cover_url?: string | null;
  bio?: string | null;
  is_verified_artisan?: boolean;
  artisan_tick_status?: ArtisanTickStatus | null;
  artisan_verified_at?: string | null;
  artisan_label?: string | null;
  points: number;
  completed_lessons: string[];
  unlocked_badges: string[];
  saved_village_ids: string[];
  saved_media_ids: string[];
  visited_village_ids: string[];
}
