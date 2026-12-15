import React from 'react';
import { Redirect, Stack } from 'expo-router';
import { colors } from '@apex/shared';
import { useMobileStore } from '@/services/MobileStoreContext';

/**
 * Vùng Xác thực ((auth)): Đăng nhập, Đăng ký, Quên mật khẩu.
 * Nếu người dùng đã đăng nhập, tự động chuyển về màn hình chính /(tabs).
 */
export default function AuthLayout() {
  const { isAuthenticated } = useMobileStore();

  if (isAuthenticated) {
    return <Redirect href="/(tabs)" />;
  }

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.surface.cream },
      }}
    />
  );
}
