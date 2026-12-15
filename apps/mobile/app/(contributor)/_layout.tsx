import React from 'react';
import { Stack } from 'expo-router';
import { colors } from '@apex/shared';
import { RoleGuard } from '@/guards/RoleGuard';

/**
 * Vùng Cộng tác viên & Nghệ nhân ((contributor)):
 * Đóng góp ảnh/video/phỏng vấn kèm ràng buộc ghi công & consent_verified.
 */
export default function ContributorLayout() {
  return (
    <RoleGuard
      allowedRoles={['contributor', 'explorer', 'admin']}
      title="Đóng góp tư liệu di sản"
      description="Đăng nhập để gửi tư liệu làng nghề kèm thông tin ghi công nghệ nhân và theo dõi tiến độ kiểm duyệt."
    >
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.surface.cream },
        }}
      />
    </RoleGuard>
  );
}
