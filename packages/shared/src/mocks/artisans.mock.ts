import type { Artisan } from '../types';

export const ARTISANS_MOCK: Artisan[] = [
  {
    id: 'art-tran-van-bay',
    village_id: 'v-thanh-ha',
    village_name: 'Làng gốm Thanh Hà',
    attribution_name: 'Nghệ nhân Trần Văn Bảy',
    honorific_title: 'Nghệ nhân ưu tú',
    years_of_craft: 42,
    avatar_url:
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80',
    quote:
      'Nghề gốm không chỉ là công việc, mà còn là linh hồn của quê hương tôi.',
    bio: 'Với hơn 40 năm gắn bó cùng nghề gốm Thanh Hà, nghệ nhân Trần Văn Bảy luôn nỗ lực gìn giữ kỹ thuật chuốt tay trên bàn xoay gỗ và truyền lại tinh hoa nghề truyền thống cho thế hệ trẻ.',
    story_title: 'Câu chuyện đời nghề',
    story_excerpt:
      'Từ cậu bé làng gốm bên sông Thu Bồn đến người nghệ nhân lặng lẽ giữ lửa lò bầu suốt bốn thập kỷ...',
    video_url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    video_duration: '04:18',
    video_subtitle_preview:
      'Phụ đề tiếng Việt: "Mỗi nắm đất sét sông Thu Bồn đều cần sự kiên nhẫn để lắng nghe nhịp bàn xoay..."',
    workshop_address: 'Khối Nam Diêu, phường Thanh Hà, TP. Hội An, tỉnh Quảng Nam',
    etiquette_notes: [
      'Xin phép nghệ nhân trước khi chụp ảnh hoặc quay phim cận cảnh.',
      'Giữ trật tự, tôn trọng không gian làm nghề và lò nung truyền thống.',
      'Không chạm tay vào sản phẩm gốm mộc đang phơi nắng ngoài sân.',
    ],
    consent_verified: true,
    consent_signed_date: '2026-11-20',
    status: 'PUBLISHED',
  },
  {
    id: 'art-nguyen-long-buu',
    village_id: 'v-non-nuoc',
    village_name: 'Làng đá mỹ nghệ Non Nước',
    attribution_name: 'Nghệ nhân Nguyễn Long Bửu',
    honorific_title: 'Nghệ nhân ưu tú',
    years_of_craft: 38,
    avatar_url:
      'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=600&q=80',
    quote:
      'Người thợ đá phải đọc được đường vân bên trong khối đá trước khi nhát đục đầu tiên chạm xuống.',
    bio: 'Gắn bó với làng đá Non Nước từ thuở niên thiếu, nghệ nhân Nguyễn Long Bửu đã hướng dẫn hàng chục học trò trẻ tiếp nối kỹ nghệ chạm khắc thủ công chuẩn mực.',
    story_title: 'Thổi hồn vào đá cẩm thạch',
    story_excerpt:
      'Hành trình gần 40 năm đối thoại với từng khối đá vô tri dưới chân Ngũ Hành Sơn...',
    video_url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    video_duration: '05:05',
    video_subtitle_preview:
      'Phụ đề tiếng Việt: "Nhát đục mạnh để phá thô, nhưng đường chạm cuối cùng phải nhẹ như hơi thở..."',
    workshop_address: 'Phường Hòa Hải, quận Ngũ Hành Sơn, TP. Đà Nẵng',
    etiquette_notes: [
      'Đứng ở khoảng cách an toàn khi nghệ nhân đang đục phá phôi đá.',
      'Hỏi ý kiến trước khi ghi âm hoặc quay video quy trình chế tác.',
    ],
    consent_verified: true,
    consent_signed_date: '2026-11-25',
    status: 'PUBLISHED',
  },
  {
    id: 'art-huynh-suong',
    village_id: 'v-kim-bong',
    village_name: 'Làng mộc Kim Bồng',
    attribution_name: 'Nghệ nhân Huỳnh Sướng',
    honorific_title: 'Nghệ nhân nhân dân',
    years_of_craft: 48,
    avatar_url:
      'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=600&q=80',
    quote:
      'Một mối mộng chuẩn không cần một cây đinh sắt nào vẫn đứng vững hàng trăm năm trước bão gió.',
    bio: 'Là hậu duệ đời thứ 13 của dòng họ mộc Kim Bồng, nghệ nhân Huỳnh Sướng dành trọn cuộc đời gìn giữ kỹ thuật chạm lộng và trùng tu kiến trúc cổ Hội An.',
    story_title: 'Người giữ thước tầm phố cổ',
    story_excerpt:
      'Bí quyết của cây thước tầm và kỹ nghệ chạm khắc hoa văn tứ linh trên gỗ mít, gỗ kiền kiền...',
    video_url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    video_duration: '06:12',
    video_subtitle_preview:
      'Phụ đề tiếng Việt: "Thước tầm là ký ức kiến trúc của cả ngôi nhà rường truyền thống..."',
    workshop_address: 'Thôn Trung Hà, xã Cẩm Kim, TP. Hội An, tỉnh Quảng Nam',
    etiquette_notes: [
      'Không tự ý sử dụng dụng cụ đục chạm sắc bén trên bàn thợ.',
      'Xin phép trước khi quay phim các bản vẽ thước tầm gia truyền.',
    ],
    consent_verified: true,
    consent_signed_date: '2026-11-28',
    status: 'PUBLISHED',
  },
  {
    id: 'art-nguyen-thi-mai-draft',
    village_id: 'v-cam-ne',
    village_name: 'Làng chiếu Cẩm Nê',
    attribution_name: 'Nghệ nhân Nguyễn Thị Mai',
    honorific_title: 'Nghệ nhân dệt chiếu',
    years_of_craft: 45,
    avatar_url:
      'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=600&q=80',
    quote: 'Sợi cói dẻo bền cũng như tình nghĩa người làng Cẩm Nê với nghề tổ.',
    bio: 'Hồ sơ nháp được biên tập viên hiện trường ghi nhận tại Hòa Vang — đang chờ ký xác nhận đồng thuận xuất bản (consent_verified) của nghệ nhân trước khi hiển thị công khai trên Mobile App.',
    story_title: 'Nhịp thoi bên sông Cẩm Lệ',
    story_excerpt: 'Đang chờ nghệ nhân duyệt bản thảo và xác nhận quyền sử dụng hình ảnh...',
    video_url: '',
    video_duration: '03:40',
    video_subtitle_preview: 'Bản nháp phụ đề đang biên tập...',
    workshop_address: 'Thôn Cẩm Nê, xã Hòa Tiến, huyện Hòa Vang, TP. Đà Nẵng',
    etiquette_notes: [
      'Xin phép trước khi chụp ảnh tại khu vực phơi cói nhuộm màu.',
    ],
    consent_verified: false,
    status: 'DRAFT',
  },
];
