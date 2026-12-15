import React from 'react';
import { Stack } from 'expo-router';
import { colors } from '@apex/shared';
import { RoleGuard } from '@/guards/RoleGuard';

/**
 * Vùng Người khám phá đã đăng nhập ((explorer)):
 * Bộ sưu tập yêu thích, Lịch sử khám phá, Thành tích & Huy hiệu, Cài đặt & Trợ giúp.
 */
export default function ExplorerLayout() {
  return (
    <RoleGuard
      allowedRoles={['explorer', 'teacher', 'contributor', 'admin']}
      title="Không gian di sản cá nhân"
      description="Đăng nhập để đồng bộ bộ sưu tập làng nghề yêu thích, lịch sử khám phá và Huy hiệu Di sản của bạn."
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
