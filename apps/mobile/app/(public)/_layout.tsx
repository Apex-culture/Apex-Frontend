import React from 'react';
import { Stack } from 'expo-router';
import { colors } from '@apex/shared';

/**
 * Vùng Công khai ((public)): Guest, Người trẻ (18–30), Giáo viên.
 * Không yêu cầu đăng nhập khi khám phá làng nghề, nghệ nhân, học nhanh và làm Quiz.
 */
export default function PublicLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.surface.cream },
      }}
    />
  );
}
