export type UiDemoState = 'loaded' | 'loading' | 'empty' | 'error';

export type UserRole = 'guest' | 'explorer' | 'teacher' | 'contributor' | 'admin';

export interface UserProfile {
  id: string;
  name: string;
  handle: string;
  email: string;
  role: UserRole;
  avatar_initials: string;
  points: number;
  completed_lessons: string[];
  unlocked_badges: string[];
  saved_village_ids: string[];
  saved_media_ids: string[];
  visited_village_ids: string[];
}
