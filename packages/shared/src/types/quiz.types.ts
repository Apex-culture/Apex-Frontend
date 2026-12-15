export interface KnowledgeCard {
  id: string;
  order: number;
  tag: string;
  title: string;
  content: string;
  highlight_fact: string;
  image_url: string;
}

export interface LearningPack {
  id: string;
  village_id: string;
  village_slug: string;
  village_name: string;
  title: string;
  estimated_minutes: number;
  cards: KnowledgeCard[];
  badge_id: string;
}

export interface QuizQuestion {
  id: string;
  village_id: string;
  category_label: string;
  question: string;
  options: [string, string, string, string];
  correct_index: number;
  explanation: string;
}

export interface HeritageBadge {
  id: string;
  village_id: string;
  name: string;
  subtitle: string;
  icon_key: 'pottery' | 'gate' | 'fan' | 'lotus' | 'stone' | 'silk';
  points: number;
  requirement_text: string;
}

export interface QuizResultSummary {
  village_id: string;
  total_questions: number;
  correct_count: number;
  score_percent: number;
  passed: boolean;
  unlocked_badge_id?: string;
}
