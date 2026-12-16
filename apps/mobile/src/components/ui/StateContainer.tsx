import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, type UiDemoState } from '@apex/shared';
import { PrimaryButton, SecondaryButton } from './Buttons';
import { SOFT_SHADOW } from './theme';

export function StateContainer({
  uiState,
  onRetry,
  emptyTitle = 'Không tìm thấy kết quả phù hợp',
  emptySubtitle = 'Hãy thử xóa bộ lọc hoặc tìm kiếm với từ khóa khác.',
  children,
}: {
  uiState: UiDemoState;
  onRetry: () => void;
  emptyTitle?: string;
  emptySubtitle?: string;
  children: React.ReactNode;
}) {
  if (uiState === 'loading') {
    return (
      <View style={[styles.stateBox, SOFT_SHADOW]}>
        <ActivityIndicator size="large" color={colors.brand.jadeGreen} />
        <Text style={styles.stateTitle}>Đang tải tư liệu di sản...</Text>
        <Text style={styles.stateDesc}>Trạng thái Loading theo chuẩn UI Apex</Text>
      </View>
    );
  }

  if (uiState === 'empty') {
    return (
      <View style={[styles.stateBox, SOFT_SHADOW]}>
        <Ionicons
          name="folder-open-outline"
          size={38}
          color={colors.brand.brown}
        />
        <Text style={styles.stateTitle}>{emptyTitle}</Text>
        <Text style={styles.stateDesc}>{emptySubtitle}</Text>
        <SecondaryButton
          label="Khôi phục dữ liệu"
          onPress={onRetry}
          style={{ marginTop: 12 }}
        />
      </View>
    );
  }

  if (uiState === 'error') {
    return (
      <View style={[styles.stateBox, styles.errorBox]}>
        <Ionicons
          name="alert-circle-outline"
          size={38}
          color={colors.semantic.error}
        />
        <Text style={[styles.stateTitle, { color: colors.semantic.error }]}>
          Không thể kết nối dữ liệu
        </Text>
        <Text style={styles.stateDesc}>
          Đang mô phỏng trạng thái Error để kiểm thử giao diện.
        </Text>
        <PrimaryButton
          label="Thử lại"
          onPress={onRetry}
          style={{ marginTop: 12, paddingHorizontal: 28 }}
        />
      </View>
    );
  }

  return <>{children}</>;
}

const styles = StyleSheet.create({
  stateBox: {
    margin: 12,
    padding: 28,
    borderRadius: 24,
    backgroundColor: colors.surface.white,
    alignItems: 'center',
    gap: 6,
  },
  errorBox: {
    backgroundColor: colors.semantic.errorBg,
  },
  stateTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.brand.deepGreen,
    textAlign: 'center',
    marginTop: 6,
  },
  stateDesc: {
    fontSize: 13,
    color: colors.text.secondary,
    textAlign: 'center',
  },
});
