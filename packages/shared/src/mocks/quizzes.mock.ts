import type { HeritageBadge, LearningPack, QuizQuestion } from '../types';

export const HERITAGE_BADGES_MOCK: HeritageBadge[] = [
  {
    id: 'badge-thanh-ha',
    village_id: 'v-thanh-ha',
    name: 'Người giữ lửa Thanh Hà',
    subtitle: 'Hoàn thành Quiz Gốm Thanh Hà ≥ 80%',
    icon_key: 'pottery',
    points: 50,
    requirement_text: 'Đạt tối thiểu 4/5 câu đúng tại Làng gốm Thanh Hà',
  },
  {
    id: 'badge-non-nuoc',
    village_id: 'v-non-nuoc',
    name: 'Hồn đá Ngũ Hành',
    subtitle: 'Hoàn thành Quiz Đá Non Nước ≥ 80%',
    icon_key: 'stone',
    points: 50,
    requirement_text: 'Đạt tối thiểu 4/5 câu đúng tại Làng đá Non Nước',
  },
  {
    id: 'badge-kim-bong',
    village_id: 'v-kim-bong',
    name: 'Thước tầm Kim Bồng',
    subtitle: 'Khám phá tinh hoa mộc Hội An',
    icon_key: 'gate',
    points: 50,
    requirement_text: 'Hoàn thành bài học & Quiz Làng mộc Kim Bồng',
  },
  {
    id: 'badge-bat-trang',
    village_id: 'v-bat-trang',
    name: 'Tinh hoa Men Lam',
    subtitle: 'Am hiểu di sản 700 năm Bát Tràng',
    icon_key: 'lotus',
    points: 60,
    requirement_text: 'Đạt tối thiểu 4/5 câu đúng tại Làng gốm Bát Tràng',
  },
  {
    id: 'badge-dong-ho',
    village_id: 'v-dong-ho',
    name: 'Sắc điệp Đông Hồ',
    subtitle: 'Lan tỏa tranh dân gian Bắc Ninh',
    icon_key: 'fan',
    points: 50,
    requirement_text: 'Khám phá trọn vẹn bài học Tranh Đông Hồ',
  },
];

export const LEARNING_PACKS_MOCK: LearningPack[] = [
  {
    id: 'lp-thanh-ha',
    village_id: 'v-thanh-ha',
    village_slug: 'gom-thanh-ha',
    village_name: 'Làng gốm Thanh Hà',
    title: 'Gói bài học: 500 năm lửa ấm Gốm Thanh Hà',
    estimated_minutes: 3,
    badge_id: 'badge-thanh-ha',
    cards: [
      {
        id: 'kc-th-1',
        order: 1,
        tag: 'NGUỒN GỐC',
        title: 'Khởi nguyên từ thế kỷ XVI bên sông Thu Bồn',
        content:
          'Làng gốm Thanh Hà (Hội An, Quảng Nam) hình thành từ thế kỷ XVI khi các lưu dân từ Thanh Hóa, Nghệ An vào lập ấp. Nhờ mỏ đất sét phù sa mịn dọc sông Thu Bồn, nghề gốm phát triển rực rỡ cùng thương cảng Hội An.',
        highlight_fact: 'Gốm Thanh Hà từng cung cấp gạch ngói xây dựng chính cho phố cổ Hội An.',
        image_url:
          'https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?auto=format&fit=crop&w=800&q=80',
      },
      {
        id: 'kc-th-2',
        order: 2,
        tag: 'KỸ THUẬT ĐỘC BẢN',
        title: 'Nung mộc không tráng men trong lò bầu',
        content:
          'Khác với nhiều dòng gốm tráng men, gốm Thanh Hà là gốm đất nung mộc. Người thợ chuốt tay hoàn toàn trên bàn xoay gỗ đạp chân rồi nung củi 24 giờ trong lò bầu để tạo sắc đỏ cam tự nhiên.',
        highlight_fact: 'Sắc đỏ cam ấm áp đến từ hàm lượng khoáng tự nhiên của đất sét sông Thu Bồn.',
        image_url:
          'https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&w=800&q=80',
      },
      {
        id: 'kc-th-3',
        order: 3,
        tag: 'DI SẢN SỐNG',
        title: 'Di sản văn hóa phi vật thể quốc gia',
        content:
          'Năm 2019, nghề gốm Thanh Hà chính thức được công nhận Di sản văn hóa phi vật thể quốc gia. Những nghệ nhân như ông Trần Văn Bảy vẫn ngày ngày giữ bàn xoay và truyền nghề cho thế hệ trẻ.',
        highlight_fact: 'Bạn đã sẵn sàng thử thách 5 câu Quiz để mở khóa Huy hiệu Người giữ lửa Thanh Hà!',
        image_url:
          'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=800&q=80',
      },
    ],
  },
  {
    id: 'lp-non-nuoc',
    village_id: 'v-non-nuoc',
    village_slug: 'da-my-nghe-non-nuoc',
    village_name: 'Làng đá mỹ nghệ Non Nước',
    title: 'Gói bài học: Hồn đá dưới chân Ngũ Hành Sơn',
    estimated_minutes: 3,
    badge_id: 'badge-non-nuoc',
    cards: [
      {
        id: 'kc-nn-1',
        order: 1,
        tag: 'LỊCH SỬ',
        title: 'Tổ nghề Huỳnh Bá Quát và 400 năm điêu khắc đá',
        content:
          'Từ thế kỷ XVII, nghệ nhân Huỳnh Bá Quát đã khai sáng nghề chế tác đá tại chân núi Ngũ Hành Sơn (Đà Nẵng), biến nơi đây thành trung tâm điêu khắc đá hàng đầu miền Trung.',
        highlight_fact: 'Mùng 6 tháng Giêng hằng năm là lễ giỗ Tổ nghề Thạch nghệ Non Nước.',
        image_url:
          'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=800&q=80',
      },
      {
        id: 'kc-nn-2',
        order: 2,
        tag: 'BẢO TỒN BỀN VỮNG',
        title: 'Giữ nghề gắn liền bảo vệ danh thắng',
        content:
          'Ngày nay, để bảo vệ quần thể danh thắng Ngũ Hành Sơn, nghệ nhân Non Nước sử dụng nguồn đá cẩm thạch khai thác hợp pháp từ các tỉnh khác nhưng vẫn giữ trọn kỹ thuật chạm khắc thủ công gia truyền.',
        highlight_fact: 'Được công nhận Di sản văn hóa phi vật thể quốc gia từ năm 2014.',
        image_url:
          'https://images.unsplash.com/photo-1599839575945-a9e5af0c3fa5?auto=format&fit=crop&w=800&q=80',
      },
    ],
  },
];

export const QUIZ_QUESTIONS_MOCK: QuizQuestion[] = [
  {
    id: 'q-th-1',
    village_id: 'v-thanh-ha',
    category_label: 'ĐỊA LÝ DI SẢN',
    question: 'Làng gốm Thanh Hà thuộc tỉnh/thành phố nào của Việt Nam?',
    options: ['Quảng Nam', 'Huế', 'Đà Nẵng', 'Quảng Ngãi'],
    correct_index: 0,
    explanation:
      'Làng gốm Thanh Hà tọa lạc tại phường Thanh Hà, thành phố Hội An, tỉnh Quảng Nam, nằm bên bờ sông Thu Bồn thơ mộng.',
  },
  {
    id: 'q-th-2',
    village_id: 'v-thanh-ha',
    category_label: 'KỸ THUẬT CHẾ TÁC',
    question: 'Điểm đặc trưng giúp sản phẩm gốm Thanh Hà có màu đỏ cam mộc mạc tự nhiên là gì?',
    options: [
      'Tráng lớp men đỏ nhập khẩu trước khi nung',
      'Chế tác từ đất sét sông Thu Bồn và nung mộc trong lò bầu, không tráng men',
      'Sơn màu thủ công sau khi sản phẩm nguội',
      'Nung bằng lò điện ở nhiệt độ siêu cao',
    ],
    correct_index: 1,
    explanation:
      'Gốm Thanh Hà là dòng gốm đất nung mộc không dùng men. Sắc đỏ cam ấm áp đến từ hàm lượng khoáng tự nhiên trong đất sét phù sa sông Thu Bồn và kỹ thuật giữ lửa lò bầu.',
  },
  {
    id: 'q-th-3',
    village_id: 'v-thanh-ha',
    category_label: 'CÔNG CỤ TRUYỀN THỐNG',
    question: 'Nghệ nhân Thanh Hà tạo hình sản phẩm gốm bằng cách nào?',
    options: [
      'Đổ khuôn công nghiệp hàng loạt',
      'Chuốt tay trực tiếp trên bàn xoay gỗ đạp chân',
      'In 3D từ bột gốm tổng hợp',
      'Đẽo gọt từ khối đất nung sẵn',
    ],
    correct_index: 1,
    explanation:
      'Nghệ nhân dùng đôi tay khéo léo chuốt trực tiếp khối đất trên bàn xoay gỗ quay bằng lực chân, tạo nên vẻ đẹp mộc mạc không chiếc nào giống hệt chiếc nào.',
  },
  {
    id: 'q-th-4',
    village_id: 'v-thanh-ha',
    category_label: 'DÒNG CHẢY LỊCH SỬ',
    question: 'Nghề gốm Thanh Hà bắt đầu hình thành từ khoảng thế kỷ nào?',
    options: ['Thế kỷ XII', 'Thế kỷ XVI', 'Thế kỷ XIX', 'Thế kỷ XX'],
    correct_index: 1,
    explanation:
      'Làng nghề hình thành từ thế kỷ XVI và phát triển rực rỡ vào thế kỷ XVII–XVIII gắn liền với thương cảng quốc tế Hội An.',
  },
  {
    id: 'q-th-5',
    village_id: 'v-thanh-ha',
    category_label: 'DANH HIỆU DI SẢN',
    question: 'Nghề gốm Thanh Hà được công nhận là Di sản văn hóa phi vật thể quốc gia vào năm nào?',
    options: ['Năm 2010', 'Năm 2015', 'Năm 2019', 'Năm 2023'],
    correct_index: 2,
    explanation:
      'Năm 2019, Bộ Văn hóa, Thể thao & Du lịch đã chính thức ghi danh Nghề gốm Thanh Hà vào Danh mục Di sản văn hóa phi vật thể quốc gia.',
  },
  // Quiz cho Làng đá Non Nước
  {
    id: 'q-nn-1',
    village_id: 'v-non-nuoc',
    category_label: 'ĐỊA LÝ DI SẢN',
    question: 'Làng đá mỹ nghệ Non Nước nằm dưới chân danh thắng nổi tiếng nào?',
    options: ['Bà Nà Hills', 'Ngũ Hành Sơn', 'Bán đảo Sơn Trà', 'Đèo Hải Vân'],
    correct_index: 1,
    explanation:
      'Làng đá mỹ nghệ Non Nước tọa lạc tại phường Hòa Hải, ngay dưới chân danh thắng Ngũ Hành Sơn (Đà Nẵng).',
  },
  {
    id: 'q-nn-2',
    village_id: 'v-non-nuoc',
    category_label: 'LỊCH SỬ TỔ NGHỀ',
    question: 'Ai là vị tổ nghề khai sáng làng đá mỹ nghệ Non Nước vào thế kỷ XVII?',
    options: ['Huỳnh Bá Quát', 'Lê Công Hành', 'Nguyễn Minh Không', 'Lý Quốc Sư'],
    correct_index: 0,
    explanation:
      'Nghệ nhân Huỳnh Bá Quát từ Thanh Hóa vào lập nghiệp và truyền dạy nghề tạc đá tại Non Nước từ thế kỷ XVII.',
  },
  {
    id: 'q-nn-3',
    village_id: 'v-non-nuoc',
    category_label: 'BẢO TỒN DI SẢN',
    question: 'Nghề điêu khắc đá Non Nước được công nhận Di sản văn hóa phi vật thể quốc gia năm nào?',
    options: ['Năm 2014', 'Năm 2018', 'Năm 2020', 'Năm 2022'],
    correct_index: 0,
    explanation:
      'Năm 2014, nghề điêu khắc đá mỹ nghệ Non Nước chính thức được ghi danh là Di sản văn hóa phi vật thể quốc gia.',
  },
  {
    id: 'q-nn-4',
    village_id: 'v-non-nuoc',
    category_label: 'ỨNG XỬ VĂN HÓA',
    question: 'Khi ghé thăm xưởng chế tác của nghệ nhân, du khách nên lưu ý điều gì?',
    options: [
      'Tự ý quay phim cận mặt nghệ nhân không cần hỏi',
      'Xin phép trước khi ghi hình và tôn trọng không gian làm nghề an toàn',
      'Mặc cả quyết liệt như ở chợ thương mại',
      'Chạm tay vào phôi đá đang chạm khắc dở',
    ],
    correct_index: 1,
    explanation:
      'Nghệ nhân là chủ thể di sản. Luôn xin phép trước khi ghi hình và giữ khoảng cách an toàn, tôn trọng không gian sáng tạo thủ công.',
  },
  {
    id: 'q-nn-5',
    village_id: 'v-non-nuoc',
    category_label: 'NGUYÊN LIỆU',
    question: 'Để bảo vệ danh thắng Ngũ Hành Sơn, hiện nay làng đá Non Nước lấy nguyên liệu từ đâu?',
    options: [
      'Tiếp tục khai thác trực tiếp từ núi Ngũ Hành Sơn',
      'Sử dụng nguồn đá cẩm thạch khai thác hợp pháp từ các địa phương khác',
      'Thay thế hoàn toàn bằng nhựa đúc',
      'Nhập khẩu 100% gạch nhân tạo',
    ],
    correct_index: 1,
    explanation:
      'Đà Nẵng nghiêm cấm khai thác đá tại danh thắng Ngũ Hành Sơn; các xưởng nghề nhập phôi đá hợp pháp từ Nghệ An, Thanh Hóa, Yên Bái để gìn giữ di sản bền vững.',
  },
];
