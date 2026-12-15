import type { Village } from '../types';

export const VILLAGES_MOCK: Village[] = [
  {
    id: 'v-thanh-ha',
    slug: 'gom-thanh-ha',
    name: 'Làng gốm Thanh Hà',
    province: 'Quảng Nam',
    district: 'Hội An',
    region: 'Miền Trung',
    category: 'Gốm',
    heritage_age: '500+ năm',
    short_description:
      'Làng gốm đất nung mộc nổi tiếng bên sông Thu Bồn, không tráng men, sắc đỏ cam ấm áp tự nhiên.',
    overview:
      'Làng gốm Thanh Hà là một trong những làng nghề truyền thống lâu đời nhất miền Trung, hình thành từ thế kỷ XVI bên bờ sông Thu Bồn. Điểm đặc trưng của gốm Thanh Hà nằm ở chất đất sét phù sa mịn, kỹ thuật chuốt tay trên bàn xoay gỗ và phương pháp nung mộc trong lò bầu hoàn toàn không dùng men hóa học.',
    cultural_meaning:
      'Mỗi sản phẩm gốm Thanh Hà từ chiếc tò he đất nung đến bình gốm mộc đều kết tinh hơi thở của đất, nước sông Thu Bồn và ngọn lửa giữ nghề qua hơn năm thế kỷ.',
    hero_image:
      'https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?auto=format&fit=crop&w=1000&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=800&q=80',
    ],
    lat: 15.8775,
    lng: 108.3056,
    map_pos: { x: 64, y: 58 },
    pin_variant: 'jade',
    history_timeline: [
      {
        id: 'th-1',
        era: 'Thế kỷ XVI',
        title: 'Hình thành làng nghề',
        description:
          'Các bậc tiền hiền từ vùng Thanh Hóa, Nghệ An di cư vào lập ấp bên sông Thu Bồn, mang theo kỹ thuật làm gốm đất nung truyền thống.',
      },
      {
        id: 'th-2',
        era: 'Thế kỷ XVII – XVIII',
        title: 'Hưng thịnh cùng thương cảng Hội An',
        description:
          'Gốm Thanh Hà cung cấp ngói âm dương, gạch nung và đồ gia dụng cho phố cổ Hội An và các thương thuyền giao thương quốc tế.',
      },
      {
        id: 'th-3',
        era: 'Năm 2019 – Nay',
        title: 'Di sản văn hóa phi vật thể quốc gia',
        description:
          'Nghề gốm Thanh Hà được Bộ Văn hóa, Thể thao & Du lịch công nhận Di sản văn hóa phi vật thể quốc gia, tiếp tục gìn giữ và lan tỏa cho thế hệ trẻ.',
      },
    ],
    craft_steps: [
      {
        id: 'cs-th-1',
        village_id: 'v-thanh-ha',
        step_order: 1,
        short_label: 'Nhào đất',
        title: 'Bước 01: Chọn và luyện đất sét sông Thu Bồn',
        description:
          'Đất sét phù sa được khai thác, phơi khô, đập mịn và nhào luyện kỹ với nước để đạt độ dẻo hoàn hảo, loại bỏ hoàn toàn bọt khí.',
        media_url:
          'https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&w=800&q=80',
        attribution_name: 'Nghệ nhân Trần Văn Bảy & Cộng đồng gốm Thanh Hà',
        consent_verified: true,
      },
      {
        id: 'cs-th-2',
        village_id: 'v-thanh-ha',
        step_order: 2,
        short_label: 'Tạo hình',
        title: 'Bước 02: Chuốt gốm trên bàn xoay gỗ',
        description:
          'Một người dùng chân đẩy bàn xoay gỗ đều nhịp, người nghệ nhân dùng đôi tay cảm nhận độ dày mỏng để tạo dáng bình, ấm, niêu đất mà không cần khuôn.',
        media_url:
          'https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?auto=format&fit=crop&w=800&q=80',
        attribution_name: 'Nghệ nhân Trần Văn Bảy & Cộng đồng gốm Thanh Hà',
        consent_verified: true,
      },
      {
        id: 'cs-th-3',
        village_id: 'v-thanh-ha',
        step_order: 3,
        short_label: 'Nung gốm',
        title: 'Bước 03: Phơi mộc & nung trong lò bầu',
        description:
          'Sản phẩm được phơi râm nhiều ngày rồi xếp vào lò bầu truyền thống nung bằng củi suốt 24 giờ, tạo sắc đỏ cam đặc trưng không cần tráng men.',
        media_url:
          'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=800&q=80',
        attribution_name: 'Cộng đồng nghệ nhân Thanh Hà',
        consent_verified: true,
      },
    ],
    sources: [
      {
        id: 'src-th-1',
        title: 'Hồ sơ Di sản văn hóa phi vật thể quốc gia: Nghề gốm Thanh Hà',
        publisher: 'Sở Văn hóa, Thể thao & Du lịch tỉnh Quảng Nam',
        year: 2019,
      },
      {
        id: 'src-th-2',
        title: 'Tư liệu điền dã & phỏng vấn cộng đồng nghệ nhân khối Nam Diêu',
        publisher: 'Nhóm nghiên cứu di sản Apex',
        year: 2026,
      },
    ],
    status: 'PUBLISHED',
    featured: true,
  },
  {
    id: 'v-non-nuoc',
    slug: 'da-my-nghe-non-nuoc',
    name: 'Làng đá mỹ nghệ Non Nước',
    province: 'Đà Nẵng',
    district: 'Ngũ Hành Sơn',
    region: 'Miền Trung',
    category: 'Đá',
    heritage_age: '400+ năm',
    short_description:
      'Nghệ thuật điêu khắc đá cẩm thạch tinh xảo dưới chân danh thắng Ngũ Hành Sơn từ thế kỷ XVII.',
    overview:
      'Nằm nép mình dưới chân núi Ngũ Hành Sơn, làng đá mỹ nghệ Non Nước do tổ nghề Huỳnh Bá Quát khai sáng từ thế kỷ XVII. Các nghệ nhân nơi đây nổi tiếng với đôi tay tài hoa thổi hồn vào từng khối đá cẩm thạch vô tri thành tác phẩm điêu khắc sống động.',
    cultural_meaning:
      'Nghề điêu khắc đá Non Nước thể hiện sự giao hòa giữa thiên nhiên kỳ vĩ xứ Quảng – Đà và tinh thần kiên trì, tỉ mỉ của người thợ thủ công Việt.',
    hero_image:
      'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1000&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1599839575945-a9e5af0c3fa5?auto=format&fit=crop&w=800&q=80',
    ],
    lat: 16.0031,
    lng: 108.2634,
    map_pos: { x: 62, y: 53 },
    pin_variant: 'gold',
    history_timeline: [
      {
        id: 'nn-1',
        era: 'Thế kỷ XVII',
        title: 'Khai sáng làng đá Non Nước',
        description:
          'Nghệ nhân Huỳnh Bá Quát từ Thanh Hóa vào lập nghiệp dưới chân Ngũ Hành Sơn, truyền dạy kỹ thuật tạc đá thủ công.',
      },
      {
        id: 'nn-2',
        era: 'Năm 2014',
        title: 'Di sản văn hóa phi vật thể quốc gia',
        description:
          'Nghề điêu khắc đá mỹ nghệ Non Nước được công nhận di sản cấp quốc gia, đồng thời chuyển sang sử dụng nguồn đá bền vững bảo vệ danh thắng.',
      },
    ],
    craft_steps: [
      {
        id: 'cs-nn-1',
        village_id: 'v-non-nuoc',
        step_order: 1,
        short_label: 'Chọn phôi đá',
        title: 'Bước 01: Tuyển chọn phôi đá và phác thảo',
        description:
          'Nghệ nhân kiểm tra thớ đá, vân đá tự nhiên để định hướng bố cục tượng, tránh vết nứt ẩn bên trong khối đá.',
        media_url:
          'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=800&q=80',
        attribution_name: 'Nghệ nhân Nguyễn Long Bửu',
        consent_verified: true,
      },
      {
        id: 'cs-nn-2',
        village_id: 'v-non-nuoc',
        step_order: 2,
        short_label: 'Chạm khắc',
        title: 'Bước 02: Đục phá thô và chạm tinh từng chi tiết',
        description:
          'Dùng bộ đục sắc bén gọt dần từng lớp đá, tạo thần thái khuôn mặt, nếp áo mềm mại và họa tiết hoa văn cổ điển.',
        media_url:
          'https://images.unsplash.com/photo-1599839575945-a9e5af0c3fa5?auto=format&fit=crop&w=800&q=80',
        attribution_name: 'Nghệ nhân Nguyễn Long Bửu',
        consent_verified: true,
      },
    ],
    sources: [
      {
        id: 'src-nn-1',
        title: 'Danh mục Di sản văn hóa phi vật thể quốc gia — Nghề đá Non Nước',
        publisher: 'Sở Văn hóa và Thể thao TP. Đà Nẵng',
        year: 2014,
      },
    ],
    status: 'PUBLISHED',
    featured: true,
  },
  {
    id: 'v-kim-bong',
    slug: 'moc-kim-bong',
    name: 'Làng mộc Kim Bồng',
    province: 'Quảng Nam',
    district: 'Hội An',
    region: 'Miền Trung',
    category: 'Mộc',
    heritage_age: '500+ năm',
    short_description:
      'Cái nôi của nghệ thuật kiến trúc nhà rường gỗ, đóng thuyền và chạm lộng tinh hoa phố cổ Hội An.',
    overview:
      'Làng mộc Kim Bồng (xã Cẩm Kim, Hội An) nổi danh với kỹ nghệ mộc xây dựng không dùng đinh sắt mà liên kết bằng hệ thống mộng gỗ chuẩn xác tuyệt đối. Các nghệ nhân Kim Bồng từng góp công lớn kiến tạo nên phố cổ Hội An và nhiều công trình cung đình Huế.',
    cultural_meaning:
      'Từng đường đục chạm lộng trên kèo, cột gỗ Kim Bồng là bản giao hưởng giữa kỹ thuật kết cấu bền vững và mỹ học dân gian Việt.',
    hero_image:
      'https://images.unsplash.com/photo-1589939705384-5185137a7f0f?auto=format&fit=crop&w=1000&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1589939705384-5185137a7f0f?auto=format&fit=crop&w=800&q=80',
    ],
    lat: 15.8685,
    lng: 108.3212,
    map_pos: { x: 66, y: 61 },
    pin_variant: 'jade',
    history_timeline: [
      {
        id: 'kb-1',
        era: 'Thế kỷ XVI',
        title: 'Lập làng nghề bên hạ lưu Thu Bồn',
        description:
          'Các nhóm thợ mộc tài hoa hội tụ, chia thành 3 nhánh: mộc xây dựng, mộc đóng thuyền và mộc gia dụng mỹ nghệ.',
      },
      {
        id: 'kb-2',
        era: 'Năm 2016',
        title: 'Công nhận Di sản phi vật thể quốc gia',
        description:
          'Nghề mộc Kim Bồng được ghi danh Di sản văn hóa phi vật thể quốc gia, giữ vai trò cốt lõi trong trùng tu phố cổ Hội An.',
      },
    ],
    craft_steps: [
      {
        id: 'cs-kb-1',
        village_id: 'v-kim-bong',
        step_order: 1,
        short_label: 'Cắt mộng',
        title: 'Bước 01: Đo đạc thước tầm và ghép mộng gỗ',
        description:
          'Sử dụng thước tầm truyền thống để tính tỷ lệ cột kèo và đục mộng khớp kín hoàn toàn không cần đinh kim loại.',
        media_url:
          'https://images.unsplash.com/photo-1589939705384-5185137a7f0f?auto=format&fit=crop&w=800&q=80',
        attribution_name: 'Nghệ nhân nhân dân Huỳnh Sướng',
        consent_verified: true,
      },
    ],
    sources: [
      {
        id: 'src-kb-1',
        title: 'Hồ sơ Di sản Nghề mộc Kim Bồng',
        publisher: 'Trung tâm Quản lý Bảo tồn Di sản Văn hóa Hội An',
        year: 2016,
      },
    ],
    status: 'PUBLISHED',
    featured: true,
  },
  {
    id: 'v-cam-ne',
    slug: 'chieu-cam-ne',
    name: 'Làng chiếu Cẩm Nê',
    province: 'Đà Nẵng',
    district: 'Hòa Vang',
    region: 'Miền Trung',
    category: 'Dệt',
    heritage_age: '400+ năm',
    short_description:
      'Làng nghề dệt chiếu hoa tiến vua nổi tiếng với sợi cói mềm bền và kỹ thuật nhuộm màu thủ công.',
    overview:
      'Tọa lạc bên dòng sông Cẩm Lệ (huyện Hòa Vang, Đà Nẵng), làng chiếu Cẩm Nê từng vang danh với những đôi chiếu hoa dày dặn, sắc màu bền đẹp được tiến cung triều Nguyễn.',
    cultural_meaning:
      'Tiếng khung cửi dệt chiếu nhịp nhàng hai người phối hợp tượng trưng cho sự đồng lòng, bền bỉ trong đời sống cộng đồng làng quê Việt.',
    hero_image:
      'https://images.unsplash.com/photo-1606722590583-6951b5ea92ad?auto=format&fit=crop&w=1000&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1606722590583-6951b5ea92ad?auto=format&fit=crop&w=800&q=80',
    ],
    lat: 15.984,
    lng: 108.191,
    map_pos: { x: 58, y: 55 },
    pin_variant: 'gold',
    history_timeline: [
      {
        id: 'cn-1',
        era: 'Thế kỷ XVI – XVII',
        title: 'Khởi nguồn nghề dệt chiếu Cẩm Nê',
        description:
          'Nghề dệt chiếu theo chân lưu dân miền Bắc vào đất Hòa Vang, phát triển mạnh nhờ nguồn cói và đay trù phú.',
      },
    ],
    craft_steps: [
      {
        id: 'cs-cn-1',
        village_id: 'v-cam-ne',
        step_order: 1,
        short_label: 'Nhuộm cói',
        title: 'Bước 01: Chẻ, phơi và nhuộm sợi cói',
        description:
          'Cây cói được chẻ đều sợi, phơi nắng cho dẻo rồi nhuộm màu đỏ, xanh, vàng và phơi lại để sắc màu thấm sâu.',
        media_url:
          'https://images.unsplash.com/photo-1606722590583-6951b5ea92ad?auto=format&fit=crop&w=800&q=80',
        attribution_name: 'Cộng đồng nghệ nhân chiếu Cẩm Nê',
        consent_verified: true,
      },
    ],
    sources: [
      {
        id: 'src-cn-1',
        title: 'Bảo tồn làng nghề truyền thống Hòa Vang',
        publisher: 'Cổng Thông tin Văn hóa Đà Nẵng',
        year: 2023,
      },
    ],
    status: 'PUBLISHED',
    featured: false,
  },
  {
    id: 'v-bat-trang',
    slug: 'gom-bat-trang',
    name: 'Làng gốm Bát Tràng',
    province: 'Hà Nội',
    district: 'Gia Lâm',
    region: 'Miền Bắc',
    category: 'Gốm',
    heritage_age: '700+ năm',
    short_description:
      'Kinh đô gốm men lam, men ngọc và men rạn nổi danh bên tả ngạn sông Hồng từ thời Lý – Trần.',
    overview:
      'Làng gốm Bát Tràng (Gia Lâm, Hà Nội) là biểu tượng đỉnh cao của nghệ thuật gốm sứ Việt Nam với các dòng men cổ truyền như men lam, men ngọc, men rạn cùng hoa văn rồng phượng, hoa sen tinh tế.',
    cultural_meaning:
      'Gốm Bát Tràng kết tinh trí tuệ thẩm mỹ và kỹ nghệ hỏa biến của cha ông, hiện diện từ bàn thờ gia tiên đến các bảo tàng mỹ thuật thế giới.',
    hero_image:
      'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=1000&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=800&q=80',
    ],
    lat: 20.9765,
    lng: 105.9145,
    map_pos: { x: 47, y: 24 },
    pin_variant: 'jade',
    history_timeline: [
      {
        id: 'bt-1',
        era: 'Thế kỷ XIV',
        title: 'Hình thành phường gốm Bát Tràng',
        description:
          'Các dòng họ thợ gốm từ Bồ Bát (Ninh Bình) tụ hội bên bờ sông Hồng, dựng lò gốm cung tiến triều đình Thăng Long.',
      },
      {
        id: 'bt-2',
        era: 'Năm 2019',
        title: 'Di sản văn hóa phi vật thể quốc gia',
        description:
          'Nghề gốm Bát Tràng được công nhận Di sản văn hóa phi vật thể quốc gia.',
      },
    ],
    craft_steps: [
      {
        id: 'cs-bt-1',
        village_id: 'v-bat-trang',
        step_order: 1,
        short_label: 'Vẽ men lam',
        title: 'Bước 01: Vẽ hoa văn bút lông và tráng men rạn',
        description:
          'Nghệ nhân dùng bút lông vẽ trực tiếp hoa văn truyền thống lên cốt gốm mộc rồi phủ lớp men cổ truyền trước khi nung ở 1.250°C.',
        media_url:
          'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=800&q=80',
        attribution_name: 'Hội nghệ nhân gốm sứ Bát Tràng',
        consent_verified: true,
      },
    ],
    sources: [
      {
        id: 'src-bt-1',
        title: 'Hồ sơ Di sản văn hóa phi vật thể quốc gia: Nghề gốm Bát Tràng',
        publisher: 'Sở Văn hóa và Thể thao Hà Nội',
        year: 2019,
      },
    ],
    status: 'PUBLISHED',
    featured: true,
  },
  {
    id: 'v-dong-ho',
    slug: 'tranh-dong-ho',
    name: 'Làng tranh dân gian Đông Hồ',
    province: 'Bắc Ninh',
    district: 'Thuận Thành',
    region: 'Miền Bắc',
    category: 'Tranh',
    heritage_age: '500+ năm',
    short_description:
      'Nghệ thuật khắc ván gỗ in tranh trên giấy Dó phủ điệp lấp lánh, đậm đà triết lý dân gian Việt.',
    overview:
      'Làng tranh Đông Hồ (Thuận Thành, Bắc Ninh) nổi tiếng với chất liệu giấy Dó quét lớp vỏ sò điệp nghiền mịn tạo ánh lấp lánh tự nhiên và bảng màu 100% thảo mộc: đen than lá tre, vàng hoa hòe, đỏ sỏi son, xanh lá chàm.',
    cultural_meaning:
      'Mỗi bức tranh Đám cưới chuột, Vinh hoa, Phú quý là lời chúc an lành và bài học nhân sinh sâu sắc mỗi dịp Tết đến xuân về.',
    hero_image:
      'https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=1000&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=800&q=80',
    ],
    lat: 21.0734,
    lng: 106.0912,
    map_pos: { x: 54, y: 21 },
    pin_variant: 'gold',
    history_timeline: [
      {
        id: 'dh-1',
        era: 'Thế kỷ XVI',
        title: 'Ra đời dòng tranh khắc gỗ Đông Hồ',
        description:
          'Làng Mái bên sông Đuống phát triển nghề khắc ván in tranh Tết phục vụ đời sống tinh thần người dân đồng bằng Bắc Bộ.',
      },
    ],
    craft_steps: [
      {
        id: 'cs-dh-1',
        village_id: 'v-dong-ho',
        step_order: 1,
        short_label: 'Quét điệp',
        title: 'Bước 01: Quét hồ điệp lên giấy Dó & in ván khắc gỗ',
        description:
          'Vỏ sò điệp tán mịn trộn hồ nếp quét bằng chổi lá thông lên giấy Dó, sau đó in lần lượt từng bản khắc gỗ màu tự nhiên.',
        media_url:
          'https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=800&q=80',
        attribution_name: 'Gia đình nghệ nhân Nguyễn Đăng Chế',
        consent_verified: true,
      },
    ],
    sources: [
      {
        id: 'src-dh-1',
        title: 'Hồ sơ đệ trình UNESCO: Nghề làm tranh dân gian Đông Hồ',
        publisher: 'Bộ Văn hóa, Thể thao & Du lịch',
        year: 2024,
      },
    ],
    status: 'PUBLISHED',
    featured: false,
  },
];
