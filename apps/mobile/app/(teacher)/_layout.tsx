import React from 'react';
import { Stack } from 'expo-router';
import { colors } from '@apex/shared';

/**
 * Vùng Giáo viên & Giảng viên ((teacher)):
 * Bộ bài giảng Giáo dục địa phương 45 phút, Chế độ trình chiếu lớp học chữ lớn (WCAG >= 4.5:1)
 * và Thư mục nguồn trích dẫn xác thực.
 */
export default function TeacherLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.surface.cream },
      }}
    />
  );
}
