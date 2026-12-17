import type { Href, useRouter } from 'expo-router';

type AppRouter = ReturnType<typeof useRouter>;

/**
 * Quay lại trang trước an toàn; nếu không có lịch sử (vd: F5 trên Web hoặc mở link trực tiếp)
 * sẽ điều hướng về fallback route để tránh lỗi "GO_BACK was not handled by any navigator".
 */
export function safeBack(router: AppRouter, fallback: Href = '/(tabs)') {
  if (router.canGoBack()) {
    router.back();
  } else {
    router.replace(fallback);
  }
}
