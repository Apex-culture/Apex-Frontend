import type { ContributionSubmission, UserProfile } from '../types';

export const CONTRIBUTIONS_MOCK: ContributionSubmission[] = [
  {
    id: 'sub-001',
    title: 'Phóng sự ngắn: Nghệ nhân trẻ tiếp nối bàn xoay Thanh Hà',
    description:
      'Ghi lại cuộc trò chuyện 3 phút với anh Trần Minh (thế hệ thứ 4 trong gia đình làm gốm Thanh Hà) về cách kết hợp hoa văn truyền thống với thiết kế tối giản.',
    village_id: 'v-thanh-ha',
    village_name: 'Làng gốm Thanh Hà',
    type: 'video',
    media_url:
      'https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?auto=format&fit=crop&w=800&q=80',
    attribution_name: 'Cộng tác viên Nguyễn Minh Anh & Anh Trần Minh',
    contributor_role: 'Cộng tác viên',
    source_note: 'Quay trực tiếp tại khối Nam Diêu ngày 05/12/2026, đã có chữ ký đồng thuận.',
    consent_verified: true,
    status: 'PENDING',
    submitted_at: '2026-12-12 09:30',
  },
  {
    id: 'sub-002',
    title: 'Bộ ảnh công đoạn nhuộm cói truyền thống Cẩm Nê',
    description:
      '6 bức ảnh tư liệu về quy trình pha màu và phơi cói dưới nắng sớm tại xã Hòa Tiến, Hòa Vang.',
    village_id: 'v-cam-ne',
    village_name: 'Làng chiếu Cẩm Nê',
    type: 'photo',
    media_url:
      'https://images.unsplash.com/photo-1606722590583-6951b5ea92ad?auto=format&fit=crop&w=800&q=80',
    attribution_name: 'Hộ nghệ nhân Nguyễn Thị Mai',
    contributor_role: 'Nghệ nhân',
    source_note: 'Cần bổ sung biên bản xác nhận đồng thuận bằng giấy từ hộ nghệ nhân.',
    consent_verified: false,
    status: 'REVISION_REQUESTED',
    reviewer_note:
      'Vui lòng bổ sung xác nhận quyền sử dụng (consent_verified) của nghệ nhân Nguyễn Thị Mai trước khi xuất bản.',
    submitted_at: '2026-12-10 15:45',
  },
  {
    id: 'sub-003',
    title: 'Phỏng vấn ký ức cây thước tầm cổ làng mộc Kim Bồng',
    description:
      'Ghi âm và chép lời chia sẻ của Nghệ nhân nhân dân Huỳnh Sướng về ý nghĩa tâm linh và kỹ thuật của thước tầm.',
    village_id: 'v-kim-bong',
    village_name: 'Làng mộc Kim Bồng',
    type: 'interview',
    media_url:
      'https://images.unsplash.com/photo-1589939705384-5185137a7f0f?auto=format&fit=crop&w=800&q=80',
    attribution_name: 'Nghệ nhân nhân dân Huỳnh Sướng',
    contributor_role: 'Nghệ nhân',
    source_note: 'Đã xác thực nguồn tư liệu và chữ ký đồng thuận xuất bản phi thương mại.',
    consent_verified: true,
    status: 'PUBLISHED',
    reviewer_note: 'Tư liệu chuẩn xác, đầy đủ ghi công và đồng thuận. Đã xuất bản lên Mobile App.',
    submitted_at: '2026-12-08 11:20',
  },
];

export const DEMO_USER_PROFILE: UserProfile = {
  id: 'u-nguyen-manh',
  name: 'Nguyễn Mạnh',
  handle: 'PNV27A',
  email: 'nguyen.manh@apex-heritage.vn',
  role: 'explorer',
  avatar_initials: 'NM',
  points: 120,
  completed_lessons: ['lp-thanh-ha'],
  unlocked_badges: ['badge-thanh-ha', 'badge-kim-bong', 'badge-dong-ho'],
  saved_village_ids: ['v-thanh-ha', 'v-non-nuoc'],
  saved_media_ids: ['lib-1'],
  visited_village_ids: ['v-thanh-ha', 'v-non-nuoc', 'v-kim-bong', 'v-bat-trang'],
};

export const DEMO_ARTISAN_PROFILE: UserProfile = {
  id: 'u-tran-van-bay',
  name: 'Trần Văn Bảy',
  handle: 'gom-thanh-ha',
  email: 'tran.van.bay@apex-heritage.vn',
  role: 'contributor',
  avatar_initials: 'TB',
  avatar_url:
    'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=400&q=80',
  bio: 'Hơn 40 năm giữ lửa lò bầu gốm đất nung Thanh Hà bên sông Thu Bồn.',
  is_verified_artisan: true,
  artisan_label: 'Nghệ nhân làm gốm',
  points: 240,
  completed_lessons: ['lp-thanh-ha'],
  unlocked_badges: ['badge-thanh-ha', 'badge-kim-bong'],
  saved_village_ids: ['v-thanh-ha', 'v-kim-bong'],
  saved_media_ids: ['lib-1'],
  visited_village_ids: ['v-thanh-ha', 'v-kim-bong'],
};
