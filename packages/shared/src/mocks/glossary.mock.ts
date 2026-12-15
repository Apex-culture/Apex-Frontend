import type { GlossaryTerm, LibraryMediaItem } from '../types';

export const GLOSSARY_TERMS_MOCK: GlossaryTerm[] = [
  {
    id: 'gl-1',
    village_id: 'v-thanh-ha',
    term: 'Lò bầu',
    category: 'Công cụ',
    definition:
      'Kiểu lò nung gốm truyền thống hình bầu dài xây bằng đất sét và gạch chịu nhiệt, giúp luồng lửa đi đều làm gốm đất nung chín đỏ cam tự nhiên.',
    example_context: 'Gốm Thanh Hà được nung mộc trong lò bầu suốt 24 giờ liên tục.',
  },
  {
    id: 'gl-2',
    village_id: 'v-thanh-ha',
    term: 'Bàn xoay gỗ',
    category: 'Công cụ',
    definition:
      'Bàn xoay thủ công vận hành bằng sức đạp chân của người phụ việc, giúp nghệ nhân chuốt tạo dáng gốm mềm mại không cần khuôn đúc.',
    example_context: 'Sự nhịp nhàng giữa người xoay bàn và người chuốt gốm quyết định độ đều của thành bình.',
  },
  {
    id: 'gl-3',
    village_id: 'v-kim-bong',
    term: 'Thước tầm',
    category: 'Kỹ thuật',
    definition:
      'Thanh tre/gỗ khắc ký hiệu tỷ lệ gia truyền dùng thay bản vẽ kỹ thuật để dựng toàn bộ khung nhà rường cổ bằng mộng gỗ.',
    example_context: 'Mỗi nghệ nhân cả của làng mộc Kim Bồng giữ một cây thước tầm riêng.',
  },
  {
    id: 'gl-4',
    village_id: 'v-dong-ho',
    term: 'Giấy Dó quét điệp',
    category: 'Nguyên liệu',
    definition:
      'Giấy làm từ vỏ cây Dó được quét hỗn hợp bột vỏ sò điệp nghiền mịn và hồ nếp, tạo bề mặt lấp lánh ánh xà cừ độc đáo.',
    example_context: 'Tranh Đông Hồ bền màu hàng chục năm nhờ nền giấy Dó quét điệp.',
  },
  {
    id: 'gl-5',
    village_id: 'v-bat-trang',
    term: 'Men rạn',
    category: 'Kỹ thuật',
    definition:
      'Dòng men cổ độc bản của Bát Tràng tạo các đường rạn chân chim tinh tế trên bề mặt nhờ sự chênh lệch độ co giãn giữa xương đất và men.',
    example_context: 'Gốm men rạn thường xuất hiện trên các bộ đồ thờ và lọ lộc bình cổ.',
  },
];

export const LIBRARY_MEDIA_MOCK: LibraryMediaItem[] = [
  {
    id: 'lib-1',
    village_id: 'v-thanh-ha',
    village_name: 'Làng gốm Thanh Hà',
    artisan_id: 'art-tran-van-bay',
    title: 'Quy trình làm gốm Thanh Hà',
    subtitle: '3 bước thủ công từ đất sét Thu Bồn đến lò bầu',
    type: 'Video',
    topic: 'Quy trình',
    thumbnail_url:
      'https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?auto=format&fit=crop&w=800&q=80',
    duration: '04:18',
    source_citation: 'Tư liệu điền dã Apex · Đồng thuận bởi Nghệ nhân Trần Văn Bảy (2026)',
    attribution_name: 'Nghệ nhân Trần Văn Bảy',
    summary:
      'Ghi lại trọn vẹn công đoạn nhào đất, chuốt gốm trên bàn xoay gỗ và kỹ thuật giữ lửa lò bầu có phụ đề tiếng Việt chuẩn xác.',
  },
  {
    id: 'lib-2',
    village_id: 'v-thanh-ha',
    village_name: 'Làng gốm Thanh Hà',
    artisan_id: 'art-tran-van-bay',
    title: 'Nghệ nhân kể chuyện',
    subtitle: '40 năm giữ lửa bên dòng sông Thu Bồn',
    type: 'Video',
    topic: 'Lịch sử',
    thumbnail_url:
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=80',
    duration: '05:10',
    source_citation: 'Phỏng vấn trực tiếp tại khối Nam Diêu, Hội An (2026)',
    attribution_name: 'Nghệ nhân Trần Văn Bảy',
    summary:
      'Tâm sự mộc mạc của Nghệ nhân ưu tú Trần Văn Bảy về ký ức làng gốm xưa và mong muốn trao truyền nghề cho thế hệ Gen Z.',
  },
  {
    id: 'lib-3',
    village_id: 'v-non-nuoc',
    village_name: 'Làng đá mỹ nghệ Non Nước',
    artisan_id: 'art-nguyen-long-buu',
    title: 'Nghệ thuật chạm khắc đá Ngũ Hành Sơn',
    subtitle: 'Bộ ảnh tư liệu di sản 400 năm tuổi',
    type: 'Hình ảnh',
    topic: 'Phong tục',
    thumbnail_url:
      'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=800&q=80',
    source_citation: 'Sở Văn hóa và Thể thao TP. Đà Nẵng (2014)',
    attribution_name: 'Nghệ nhân Nguyễn Long Bửu',
    summary:
      'Tuyển tập hình ảnh sắc nét về lễ giỗ Tổ nghề Thạch nghệ (mùng 6 tháng Giêng) và các công đoạn chạm tinh tượng đá.',
  },
  {
    id: 'lib-4',
    village_id: 'v-kim-bong',
    village_name: 'Làng mộc Kim Bồng',
    artisan_id: 'art-huynh-suong',
    title: 'Tư liệu giảng dạy: Kiến trúc mộng gỗ Kim Bồng',
    subtitle: 'Tài liệu chuẩn trích dẫn môn Giáo dục địa phương',
    type: 'Tài liệu',
    topic: 'Lịch sử',
    thumbnail_url:
      'https://images.unsplash.com/photo-1589939705384-5185137a7f0f?auto=format&fit=crop&w=800&q=80',
    source_citation: 'Trung tâm Quản lý Bảo tồn Di sản Văn hóa Hội An (2016)',
    attribution_name: 'Nghệ nhân Huỳnh Sướng',
    summary:
      'Bài tổng hợp có nguồn trích dẫn minh bạch giúp giáo viên trình chiếu trong tiết học 45 phút về kiến trúc gỗ truyền thống Quảng Nam.',
  },
  {
    id: 'lib-5',
    village_id: 'v-dong-ho',
    village_name: 'Làng tranh dân gian Đông Hồ',
    title: 'Bảng màu thảo mộc trên giấy Dó quét điệp',
    subtitle: 'Giải thích thuật ngữ nguyên liệu cổ truyền',
    type: 'Tài liệu',
    topic: 'Thuật ngữ',
    thumbnail_url:
      'https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=800&q=80',
    source_citation: 'Hồ sơ đệ trình UNESCO — Bộ VH,TT&DL (2024)',
    attribution_name: 'Cộng đồng nghệ nhân tranh Đông Hồ',
    summary:
      'Chi tiết cách tạo 5 sắc màu thiên nhiên từ vỏ sò điệp, hoa hòe, lá chàm, sỏi son và than lá tre.',
  },
];
