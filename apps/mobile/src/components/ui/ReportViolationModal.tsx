import React, { useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radii } from '@apex/shared';
import {
  CONTENT_REPORT_REASONS,
  REPORT_DESCRIPTION_MAX_LENGTH,
  type ContentReportReason,
} from '@/services/api/report.service';
import { useAppTheme } from '@/theme/useAppTheme';
import { SERIF_FONT } from './HeritageDecorations';
import { useResponsive } from './useResponsive';

interface ReportViolationModalProps {
  visible: boolean;
  targetLabel?: string;
  isSubmitting?: boolean;
  errorMessage?: string;
  onClose: () => void;
  onSubmit: (payload: {
    reason: ContentReportReason;
    description?: string;
  }) => void | Promise<void>;
}

export function ReportViolationModal({
  visible,
  targetLabel = 'nội dung',
  isSubmitting = false,
  errorMessage = '',
  onClose,
  onSubmit,
}: ReportViolationModalProps) {
  const theme = useAppTheme();
  const { width, isTablet } = useResponsive();
  const [reason, setReason] = useState<ContentReportReason | null>(null);
  const [note, setNote] = useState('');
  const [localError, setLocalError] = useState('');

  const modalMaxWidth = Math.min(width - 32, isTablet ? 460 : 380);
  const bodyTextColor = theme.isDark ? theme.textPrimary : colors.text.primary;
  const trimmedNote = note.trim();
  const noteOverLimit = trimmedNote.length > REPORT_DESCRIPTION_MAX_LENGTH;
  const displayedError = localError || errorMessage;

  const handleClose = () => {
    if (isSubmitting) return;
    setReason(null);
    setNote('');
    setLocalError('');
    onClose();
  };

  const handleConfirm = async () => {
    if (!reason) {
      setLocalError('Vui lòng chọn lý do báo cáo.');
      return;
    }
    if (noteOverLimit) {
      setLocalError(`Ghi chú tối đa ${REPORT_DESCRIPTION_MAX_LENGTH} ký tự.`);
      return;
    }
    setLocalError('');
    await onSubmit({
      reason,
      description: trimmedNote || undefined,
    });
  };

  return (
    <Modal
      transparent
      visible={visible}
      animationType="fade"
      onRequestClose={handleClose}
    >
      <View style={styles.backdrop}>
        <View
          style={[
            styles.modalCard,
            {
              maxWidth: modalMaxWidth,
              backgroundColor: theme.surfaceCard,
              borderColor: theme.border,
            },
          ]}
        >
          <Text style={[styles.modalTitle, { color: theme.textPrimary }]}>
            Báo cáo {targetLabel}
          </Text>
          <Text style={[styles.modalDesc, { color: theme.textSecondary }]}>
            Chọn lý do báo cáo để quản trị viên kiểm tra và xử lý.
          </Text>

          <View style={styles.reasonList}>
            {CONTENT_REPORT_REASONS.map((option) => {
              const selected = reason === option.value;
              return (
                <Pressable
                  key={option.value}
                  accessibilityRole="radio"
                  accessibilityState={{ selected }}
                  onPress={() => {
                    setReason(option.value);
                    if (localError) setLocalError('');
                  }}
                  style={[
                    styles.reasonItem,
                    {
                      backgroundColor: selected
                        ? theme.surface
                        : theme.surfaceCard,
                      borderColor: selected ? theme.accent : theme.border,
                    },
                  ]}
                >
                  <Ionicons
                    name={
                      selected ? 'radio-button-on' : 'radio-button-off-outline'
                    }
                    size={18}
                    color={selected ? theme.accent : theme.textSecondary}
                  />
                  <Text
                    style={[
                      styles.reasonLabel,
                      { color: bodyTextColor },
                      selected && {
                        color: theme.textPrimary,
                        fontWeight: '600',
                      },
                    ]}
                  >
                    {option.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <TextInput
            accessibilityLabel="Ghi chú báo cáo thêm"
            multiline
            placeholder={`Ghi chú thêm (không bắt buộc, tối đa ${REPORT_DESCRIPTION_MAX_LENGTH} ký tự)...`}
            placeholderTextColor={theme.textSecondary}
            value={note}
            onChangeText={(value) => {
              setNote(value);
              if (localError) setLocalError('');
            }}
            editable={!isSubmitting}
            style={[
              styles.reportInput,
              {
                backgroundColor: theme.surface,
                borderColor: theme.border,
                color: bodyTextColor,
              },
            ]}
          />
          <Text
            style={[
              styles.charCount,
              { color: theme.textSecondary },
              noteOverLimit && styles.charCountError,
            ]}
          >
            {trimmedNote.length}/{REPORT_DESCRIPTION_MAX_LENGTH}
          </Text>

          {displayedError ? (
            <Text accessibilityLiveRegion="polite" style={styles.modalError}>
              {displayedError}
            </Text>
          ) : null}

          <View style={styles.modalButtons}>
            <Pressable
              accessibilityRole="button"
              onPress={handleClose}
              disabled={isSubmitting}
              style={[
                styles.modalCancelBtn,
                {
                  backgroundColor: theme.surface,
                  borderColor: theme.border,
                },
              ]}
            >
              <Text style={[styles.modalCancelText, { color: theme.textPrimary }]}>
                Hủy
              </Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={() => void handleConfirm()}
              disabled={isSubmitting || noteOverLimit}
              style={[
                styles.modalSubmitBtn,
                (isSubmitting || noteOverLimit) && { opacity: 0.65 },
              ]}
            >
              {isSubmitting ? (
                <ActivityIndicator size="small" color={colors.surface.white} />
              ) : (
                <Text style={styles.modalSubmitText}>Gửi báo cáo</Text>
              )}
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(24, 63, 50, 0.35)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  modalCard: {
    width: '100%',
    borderRadius: 20,
    borderWidth: 1,
    padding: 18,
    gap: 10,
  },
  modalTitle: {
    fontFamily: SERIF_FONT,
    fontSize: 18,
    fontWeight: '700',
  },
  modalDesc: {
    fontSize: 13,
    lineHeight: 19,
  },
  reasonList: {
    gap: 8,
    marginTop: 4,
  },
  reasonItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: radii.md,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  reasonLabel: {
    flex: 1,
    fontSize: 13.5,
  },
  reportInput: {
    minHeight: 76,
    borderRadius: radii.md,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13.5,
    textAlignVertical: 'top',
    marginTop: 4,
  },
  charCount: {
    alignSelf: 'flex-end',
    fontSize: 11.5,
  },
  charCountError: {
    color: colors.semantic.error,
    fontWeight: '700',
  },
  modalError: {
    color: colors.semantic.error,
    fontSize: 12.5,
    fontWeight: '600',
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  modalCancelBtn: {
    flex: 1,
    borderRadius: radii.pill,
    borderWidth: 1,
    paddingVertical: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalCancelText: {
    fontSize: 14,
    fontWeight: '600',
  },
  modalSubmitBtn: {
    flex: 1,
    borderRadius: radii.pill,
    backgroundColor: colors.brand.jadeGreen,
    paddingVertical: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalSubmitText: {
    color: colors.surface.white,
    fontSize: 14,
    fontWeight: '700',
  },
});
