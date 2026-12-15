export interface GlossaryTerm {
  id: string;
  village_id: string;
  term: string;
  category: 'Kỹ thuật' | 'Nguyên liệu' | 'Công cụ' | 'Phong tục';
  definition: string;
  example_context: string;
}

export type LibraryMediaType = 'Video' | 'Hình ảnh' | 'Tài liệu';

export type LibraryTopicCategory = 'Lịch sử' | 'Phong tục' | 'Thuật ngữ' | 'Quy trình';

export interface LibraryMediaItem {
  id: string;
  village_id: string;
  village_name: string;
  artisan_id?: string;
  title: string;
  subtitle: string;
  type: LibraryMediaType;
  topic: LibraryTopicCategory;
  thumbnail_url: string;
  duration?: string;
  source_citation: string;
  attribution_name: string;
  summary: string;
}
