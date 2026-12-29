import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useQueryClient, type InfiniteData } from '@tanstack/react-query';
import { colors, radii } from '@apex/shared';
import {
  useCreateCommentMutation,
  useDeleteCommentMutation,
  usePostCommentsQuery,
  useReportCommentMutation,
  useUpdateCommentMutation,
} from '@/hooks/queries/useApiQueries';
import {
  COMMENT_MAX_LENGTH,
  COMMENT_REPORT_REASONS,
  REPORT_DESCRIPTION_MAX_LENGTH,
  type CommentReportReason,
  type CommentsPageResult,
  type PostComment,
} from '@/services/api/comment.service';
import { isAppApiError } from '@/services/http/apiError';
import { useMobileStore } from '@/services/MobileStoreContext';
import { queryKeys } from '@/services/query/queryKeys';
import { useAppTheme } from '@/theme/useAppTheme';
import { PrimaryButton, SecondaryButton } from './Buttons';
import { SERIF_FONT, SOFT_SHADOW } from './HeritageDecorations';
import { useResponsive } from './useResponsive';

interface PostCommentsSectionProps {
  postId: string;
  initialCount?: number;
  disabled?: boolean;
  autoFocusComposer?: boolean;
}

function formatRelativeTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Vừa xong';
  const diffMin = Math.floor((Date.now() - date.getTime()) / 60000);
  if (diffMin < 1) return 'Vừa xong';
  if (diffMin < 60) return `${diffMin} phút trước`;
  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) return `${diffHours} giờ trước`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 30) return `${diffDays} ngày trước`;
  return date.toLocaleDateString('vi-VN');
}

export function PostCommentsSection({
  postId,
  initialCount = 0,
  disabled = false,
  autoFocusComposer = false,
}: PostCommentsSectionProps) {
  const queryClient = useQueryClient();
  const { isAuthenticated, activeRole, requireAuth } = useMobileStore();
  const theme = useAppTheme();
  const { width, isSmallPhone, isTablet } = useResponsive();
  const commentsQuery = usePostCommentsQuery(postId, !disabled);
  const createMutation = useCreateCommentMutation(postId);
  const updateMutation = useUpdateCommentMutation(postId);
  const deleteMutation = useDeleteCommentMutation(postId);
  const reportMutation = useReportCommentMutation(postId);

  const [draft, setDraft] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<PostComment | null>(null);
  const [reportTarget, setReportTarget] = useState<PostComment | null>(null);
  const [reportReason, setReportReason] = useState<CommentReportReason | null>(
    null
  );
  const [reportNote, setReportNote] = useState('');
  const [reportError, setReportError] = useState('');
  const [notice, setNotice] = useState('');
  const modalMaxWidth = Math.min(width - 32, isTablet ? 460 : 380);
  const bodyTextColor = theme.isDark ? theme.textPrimary : colors.text.primary;

  useEffect(() => {
    if (!disabled) {
      void commentsQuery.refetch();
    }
    // Refetch comments when auth state changes so isOwner/hasReported stay accurate
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated, disabled]);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(''), 2800);
    return () => clearTimeout(timer);
  }, [notice]);

  const pages = commentsQuery.data?.pages ?? [];
  const comments = pages.flatMap((page) => page.comments);
  const totalCount = pages[0]?.meta.total ?? initialCount;

  const trimmedDraft = draft.trim();
  const draftOverLimit = trimmedDraft.length > COMMENT_MAX_LENGTH;
  const canSubmitDraft =
    trimmedDraft.length > 0 && !draftOverLimit && !createMutation.isPending;

  const trimmedEdit = editText.trim();
  const editOverLimit = trimmedEdit.length > COMMENT_MAX_LENGTH;
  const editingComment = comments.find((c) => c.id === editingId) ?? null;
  const canSaveEdit =
    Boolean(editingComment) &&
    trimmedEdit.length > 0 &&
    !editOverLimit &&
    trimmedEdit !== editingComment?.content &&
    !updateMutation.isPending;

  const trimmedReportNote = reportNote.trim();
  const reportNoteOverLimit =
    trimmedReportNote.length > REPORT_DESCRIPTION_MAX_LENGTH;
  const canSubmitReport =
    Boolean(reportTarget) &&
    Boolean(reportReason) &&
    !reportNoteOverLimit &&
    !reportMutation.isPending;

  const handleSubmitComment = async () => {
    if (!canSubmitDraft) return;
    try {
      await createMutation.mutateAsync(trimmedDraft);
      setDraft('');
      setNotice('Đã gửi bình luận.');
    } catch (error) {
      setNotice(
        error instanceof Error
          ? error.message
          : 'Không thể gửi bình luận. Vui lòng thử lại.'
      );
    }
  };

  const handleStartEdit = (comment: PostComment) => {
    setEditingId(comment.id);
    setEditText(comment.content);
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditText('');
  };

  const handleSaveEdit = async () => {
    if (!editingId || !canSaveEdit) return;
    try {
      await updateMutation.mutateAsync({
        commentId: editingId,
        content: trimmedEdit,
      });
      setEditingId(null);
      setEditText('');
      setNotice('Đã cập nhật bình luận.');
    } catch (error) {
      if (isAppApiError(error) && error.statusCode === 404) {
        setEditingId(null);
        setEditText('');
        void commentsQuery.refetch();
        setNotice('Bình luận không còn tồn tại.');
        return;
      }
      setNotice(
        error instanceof Error
          ? error.message
          : 'Không thể cập nhật bình luận. Vui lòng thử lại.'
      );
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget || deleteMutation.isPending) return;
    try {
      await deleteMutation.mutateAsync(deleteTarget.id);
      if (editingId === deleteTarget.id) {
        setEditingId(null);
        setEditText('');
      }
      setDeleteTarget(null);
      setNotice('Đã xóa bình luận.');
    } catch (error) {
      setDeleteTarget(null);
      if (isAppApiError(error) && error.statusCode === 404) {
        void commentsQuery.refetch();
        setNotice('Bình luận không còn tồn tại.');
        return;
      }
      setNotice(
        error instanceof Error
          ? error.message
          : 'Không thể xóa bình luận. Vui lòng thử lại.'
      );
    }
  };

  const handleOpenReport = (comment: PostComment) => {
    setReportTarget(comment);
    setReportReason(null);
    setReportNote('');
    setReportError('');
  };

  const handleCloseReport = () => {
    setReportTarget(null);
    setReportReason(null);
    setReportNote('');
    setReportError('');
  };

  const handleSubmitReport = async () => {
    if (!reportTarget || !reportReason || !canSubmitReport) return;
    setReportError('');
    const targetCommentId = reportTarget.id;
    try {
      await reportMutation.mutateAsync({
        commentId: targetCommentId,
        reason: reportReason,
        description: trimmedReportNote || undefined,
      });
      handleCloseReport();
      setNotice('Đã ghi nhận báo cáo vi phạm. Quản trị viên sẽ xem xét.');
    } catch (error) {
      if (isAppApiError(error) && error.statusCode === 409) {
        queryClient.setQueryData<InfiniteData<CommentsPageResult>>(
          queryKeys.comments.list(postId),
          (data) =>
            data
              ? {
                  ...data,
                  pages: data.pages.map((page) => ({
                    ...page,
                    comments: page.comments.map((comment) =>
                      comment.id === targetCommentId
                        ? { ...comment, hasReported: true }
                        : comment
                    ),
                  })),
                }
              : data
        );
        handleCloseReport();
        setNotice('Bạn đã báo cáo bình luận này trước đó.');
        return;
      }
      if (isAppApiError(error) && error.statusCode === 404) {
        handleCloseReport();
        void commentsQuery.refetch();
        setNotice('Bình luận này đã bị xóa.');
        return;
      }
      setReportError(
        error instanceof Error
          ? error.message
          : 'Không thể gửi báo cáo. Vui lòng thử lại.'
      );
    }
  };

  const handleGuestLogin = () => {
    requireAuth(
      'Đăng nhập để viết bình luận, hỏi kinh nghiệm tham quan và trao đổi cùng cộng đồng làng nghề.',
      () => void commentsQuery.refetch(),
      'Đăng nhập để bình luận'
    );
  };

  return (
    <View
      style={[
        styles.container,
        SOFT_SHADOW,
        {
          backgroundColor: theme.surfaceCard,
          borderColor: theme.border,
          padding: isSmallPhone ? 12 : 16,
        },
      ]}
    >
      <Text style={[styles.heading, { color: theme.textPrimary }]}>
        Bình luận ({totalCount})
      </Text>

      {notice ? (
        <Text accessibilityLiveRegion="polite" style={styles.notice}>
          {notice}
        </Text>
      ) : null}

      {disabled ? (
        <Text style={[styles.emptySubText, { color: theme.textSecondary }]}>
          Bài viết mẫu chỉ hỗ trợ xem trước; hãy mở bài viết đã xuất bản từ máy
          chủ để thảo luận.
        </Text>
      ) : (
        <>
          {isAuthenticated ? (
            <View
              style={[
                styles.composerCard,
                {
                  backgroundColor: theme.surface,
                  borderColor: theme.border,
                },
              ]}
            >
              <TextInput
                accessibilityLabel="Ô nhập bình luận mới"
                autoFocus={autoFocusComposer}
                multiline
                placeholder="Hỏi thêm kinh nghiệm đi trải nghiệm hoặc góp ý thông tin..."
                placeholderTextColor={theme.textSecondary}
                value={draft}
                onChangeText={setDraft}
                editable={!createMutation.isPending}
                style={[styles.input, { color: bodyTextColor }]}
              />
              {draftOverLimit ? (
                <Text style={styles.limitWarningText}>
                  Bình luận tối đa {COMMENT_MAX_LENGTH} ký tự.
                </Text>
              ) : null}
              <View style={styles.composerFooter}>
                <Text
                  style={[
                    styles.charCount,
                    { color: theme.textSecondary },
                    draftOverLimit && styles.charCountError,
                  ]}
                >
                  {trimmedDraft.length}/{COMMENT_MAX_LENGTH}
                </Text>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Gửi bình luận"
                  disabled={!canSubmitDraft}
                  onPress={() => void handleSubmitComment()}
                  style={[
                    styles.sendBtn,
                    !canSubmitDraft && styles.sendBtnDisabled,
                  ]}
                >
                  {createMutation.isPending ? (
                    <ActivityIndicator
                      size="small"
                      color={colors.surface.white}
                    />
                  ) : (
                    <Text style={styles.sendBtnText}>Gửi</Text>
                  )}
                </Pressable>
              </View>
            </View>
          ) : (
            <View
              style={[
                styles.guestPrompt,
                {
                  backgroundColor: theme.surface,
                  borderColor: theme.border,
                },
              ]}
            >
              <Text style={[styles.guestTitle, { color: theme.textPrimary }]}>
                Đăng nhập để bình luận
              </Text>
              <Text style={[styles.guestDesc, { color: theme.textSecondary }]}>
                Bạn có thể đọc toàn bộ bình luận bên dưới. Đăng nhập để đặt câu
                hỏi hoặc chia sẻ kinh nghiệm tham quan làng nghề.
              </Text>
              <PrimaryButton
                label="Đăng nhập để bình luận"
                onPress={handleGuestLogin}
                style={{ marginTop: 6 }}
              />
            </View>
          )}

          {commentsQuery.isLoading ? (
            <View style={styles.skeletonList}>
              {[0, 1, 2].map((key) => (
                <View key={key} style={styles.skeletonRow}>
                  <View style={styles.skeletonAvatar} />
                  <View style={styles.skeletonBody}>
                    <View style={styles.skeletonLineShort} />
                    <View style={styles.skeletonLineFull} />
                  </View>
                </View>
              ))}
            </View>
          ) : commentsQuery.isError ? (
            <View style={styles.stateBox}>
              <Text style={styles.emptySubText}>
                Không thể tải danh sách bình luận. Vui lòng thử lại.
              </Text>
              <Pressable
                accessibilityRole="button"
                onPress={() => void commentsQuery.refetch()}
                style={styles.retryBtn}
              >
                <Text style={styles.retryText}>Thử lại</Text>
              </Pressable>
            </View>
          ) : comments.length === 0 ? (
            <View style={styles.stateBox}>
              <Ionicons
                name="chatbubbles-outline"
                size={26}
                color={colors.text.secondary}
              />
              <Text style={styles.emptySubText}>
                Chưa có bình luận nào. Hãy là người đầu tiên đặt câu hỏi hoặc
                chia sẻ kinh nghiệm!
              </Text>
            </View>
          ) : (
            <View style={styles.list}>
              {comments.map((comment) => {
                const isEditingThis = editingId === comment.id;
                return (
                  <View
                    key={comment.id}
                    style={[styles.commentCard, { borderTopColor: theme.border }]}
                  >
                    <View style={styles.commentHeader}>
                      {comment.author.avatarUrl ? (
                        <Image
                          source={{ uri: comment.author.avatarUrl }}
                          style={styles.avatar}
                        />
                      ) : (
                        <View
                          style={[
                            styles.avatar,
                            styles.avatarFallback,
                            { backgroundColor: theme.surfaceMuted },
                          ]}
                        >
                          <Text
                            style={[
                              styles.avatarInitial,
                              { color: theme.textPrimary },
                            ]}
                          >
                            {comment.author.fullName.slice(0, 1).toUpperCase()}
                          </Text>
                        </View>
                      )}
                      <View style={{ flex: 1 }}>
                        <View style={styles.authorNameRow}>
                          <Text
                            style={[
                              styles.authorName,
                              { color: theme.textPrimary },
                            ]}
                          >
                            {comment.author.fullName}
                          </Text>
                          {comment.author.isVerifiedArtisan ? (
                            <View style={styles.artisanBadge}>
                              <Ionicons
                                name="star"
                                size={10}
                                color={colors.brand.gold}
                              />
                              <Text style={styles.artisanBadgeText}>
                                Nghệ nhân xác thực
                              </Text>
                            </View>
                          ) : null}
                        </View>
                        <Text
                          style={[
                            styles.timestamp,
                            { color: theme.textSecondary },
                          ]}
                        >
                          {formatRelativeTime(comment.createdAt)}
                          {comment.isEdited ? ' · Đã chỉnh sửa' : ''}
                        </Text>
                      </View>
                    </View>

                    {isEditingThis ? (
                      <View
                        style={[
                          styles.editBox,
                          {
                            backgroundColor: theme.surface,
                            borderColor: theme.accent,
                          },
                        ]}
                      >
                        <TextInput
                          accessibilityLabel="Chỉnh sửa nội dung bình luận"
                          multiline
                          value={editText}
                          onChangeText={setEditText}
                          editable={!updateMutation.isPending}
                          style={[styles.editInput, { color: bodyTextColor }]}
                        />
                        {editOverLimit ? (
                          <Text style={styles.limitWarningText}>
                            Bình luận tối đa {COMMENT_MAX_LENGTH} ký tự.
                          </Text>
                        ) : null}
                        <View style={styles.editFooter}>
                          <Text
                            style={[
                              styles.charCount,
                              { color: theme.textSecondary },
                              editOverLimit && styles.charCountError,
                            ]}
                          >
                            {trimmedEdit.length}/{COMMENT_MAX_LENGTH}
                          </Text>
                          <View style={styles.editButtons}>
                            <Pressable
                              accessibilityRole="button"
                              onPress={handleCancelEdit}
                              disabled={updateMutation.isPending}
                              style={[
                                styles.cancelSmallBtn,
                                {
                                  backgroundColor: theme.surfaceCard,
                                  borderColor: theme.border,
                                },
                              ]}
                            >
                              <Text
                                style={[
                                  styles.cancelSmallText,
                                  { color: theme.textPrimary },
                                ]}
                              >
                                Hủy
                              </Text>
                            </Pressable>
                            <Pressable
                              accessibilityRole="button"
                              onPress={() => void handleSaveEdit()}
                              disabled={!canSaveEdit}
                              style={[
                                styles.saveSmallBtn,
                                !canSaveEdit && styles.sendBtnDisabled,
                              ]}
                            >
                              {updateMutation.isPending ? (
                                <ActivityIndicator
                                  size="small"
                                  color={colors.surface.white}
                                />
                              ) : (
                                <Text style={styles.saveSmallText}>Lưu</Text>
                              )}
                            </Pressable>
                          </View>
                        </View>
                      </View>
                    ) : (
                      <Text
                        style={[styles.commentBody, { color: bodyTextColor }]}
                      >
                        {comment.content}
                      </Text>
                    )}

                    {isAuthenticated && !isEditingThis ? (
                      <View style={styles.actionRow}>
                        {comment.isOwner ? (
                          <>
                            <Pressable
                              accessibilityRole="button"
                              accessibilityLabel="Chỉnh sửa bình luận"
                              onPress={() => handleStartEdit(comment)}
                              style={styles.actionBtn}
                            >
                              <Ionicons
                                name="create-outline"
                                size={14}
                                color={colors.brand.jadeGreen}
                              />
                              <Text style={styles.editActionText}>
                                Chỉnh sửa
                              </Text>
                            </Pressable>
                            <Pressable
                              accessibilityRole="button"
                              accessibilityLabel="Xóa bình luận"
                              onPress={() => setDeleteTarget(comment)}
                              style={styles.actionBtn}
                            >
                              <Ionicons
                                name="trash-outline"
                                size={14}
                                color={colors.semantic.error}
                              />
                              <Text style={styles.deleteActionText}>Xóa</Text>
                            </Pressable>
                          </>
                        ) : activeRole === 'admin' ? (
                          <Pressable
                            accessibilityRole="button"
                            accessibilityLabel="Xóa bình luận vi phạm"
                            onPress={() => setDeleteTarget(comment)}
                            style={styles.actionBtn}
                          >
                            <Ionicons
                              name="trash-outline"
                              size={14}
                              color={colors.semantic.error}
                            />
                            <Text style={styles.deleteActionText}>Xóa</Text>
                          </Pressable>
                        ) : comment.hasReported ? (
                          <View style={styles.reportedBadge}>
                            <Ionicons
                              name="checkmark-circle-outline"
                              size={14}
                              color={colors.text.secondary}
                            />
                            <Text style={styles.reportedText}>Đã báo cáo</Text>
                          </View>
                        ) : (
                          <Pressable
                            accessibilityRole="button"
                            accessibilityLabel="Báo cáo vi phạm bình luận"
                            onPress={() => handleOpenReport(comment)}
                            style={styles.actionBtn}
                          >
                            <Ionicons
                              name="flag-outline"
                              size={14}
                              color={colors.text.secondary}
                            />
                            <Text style={styles.reportActionText}>
                              Báo cáo vi phạm
                            </Text>
                          </Pressable>
                        )}
                      </View>
                    ) : null}
                  </View>
                );
              })}

              {commentsQuery.hasNextPage ? (
                <SecondaryButton
                  label={
                    commentsQuery.isFetchingNextPage
                      ? 'Đang tải...'
                      : 'Xem thêm bình luận'
                  }
                  onPress={() => void commentsQuery.fetchNextPage()}
                />
              ) : null}
            </View>
          )}
        </>
      )}

      {/* Delete Confirmation Modal */}
      <Modal
        transparent
        visible={deleteTarget !== null}
        animationType="fade"
        onRequestClose={() => setDeleteTarget(null)}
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
              Xóa bình luận?
            </Text>
            <Text style={[styles.modalDesc, { color: theme.textSecondary }]}>
              Bình luận này sẽ bị xóa khỏi bài viết và không thể khôi phục.
            </Text>
            <View style={styles.modalButtons}>
              <Pressable
                accessibilityRole="button"
                onPress={() => setDeleteTarget(null)}
                disabled={deleteMutation.isPending}
                style={[
                  styles.modalCancelBtn,
                  {
                    backgroundColor: theme.surface,
                    borderColor: theme.border,
                  },
                ]}
              >
                <Text
                  style={[styles.modalCancelText, { color: theme.textPrimary }]}
                >
                  Hủy
                </Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                onPress={() => void handleConfirmDelete()}
                disabled={deleteMutation.isPending}
                style={styles.modalDeleteBtn}
              >
                {deleteMutation.isPending ? (
                  <ActivityIndicator size="small" color={colors.surface.white} />
                ) : (
                  <Text style={styles.modalDeleteText}>Xóa</Text>
                )}
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      {/* Report Violation Modal */}
      <Modal
        transparent
        visible={reportTarget !== null}
        animationType="fade"
        onRequestClose={handleCloseReport}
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
              Báo cáo vi phạm
            </Text>
            <Text style={[styles.modalDesc, { color: theme.textSecondary }]}>
              Chọn lý do báo cáo để quản trị viên kiểm tra và xử lý.
            </Text>
            <View style={styles.reasonList}>
              {COMMENT_REPORT_REASONS.map((option) => {
                const selected = reportReason === option.value;
                return (
                  <Pressable
                    key={option.value}
                    accessibilityRole="radio"
                    accessibilityState={{ selected }}
                    onPress={() => {
                      setReportReason(option.value);
                      if (reportError) setReportError('');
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
              placeholder="Ghi chú thêm (không bắt buộc, tối đa 300 ký tự)..."
              placeholderTextColor={theme.textSecondary}
              value={reportNote}
              onChangeText={(value) => {
                setReportNote(value);
                if (reportError) setReportError('');
              }}
              editable={!reportMutation.isPending}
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
                { color: theme.textSecondary, alignSelf: 'flex-end', marginTop: 4 },
                reportNoteOverLimit && styles.charCountError,
              ]}
            >
              {trimmedReportNote.length}/{REPORT_DESCRIPTION_MAX_LENGTH}
            </Text>
            {reportNoteOverLimit ? (
              <Text style={styles.limitWarningText}>
                Ghi chú tối đa {REPORT_DESCRIPTION_MAX_LENGTH} ký tự.
              </Text>
            ) : null}
            {reportError ? (
              <Text accessibilityLiveRegion="polite" style={styles.modalError}>
                {reportError}
              </Text>
            ) : null}
            <View style={styles.modalButtons}>
              <Pressable
                accessibilityRole="button"
                onPress={handleCloseReport}
                disabled={reportMutation.isPending}
                style={[
                  styles.modalCancelBtn,
                  {
                    backgroundColor: theme.surface,
                    borderColor: theme.border,
                  },
                ]}
              >
                <Text
                  style={[styles.modalCancelText, { color: theme.textPrimary }]}
                >
                  Hủy
                </Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                onPress={() => void handleSubmitReport()}
                disabled={!canSubmitReport}
                style={[
                  styles.modalDeleteBtn,
                  !canSubmitReport && styles.sendBtnDisabled,
                ]}
              >
                {reportMutation.isPending ? (
                  <ActivityIndicator size="small" color={colors.surface.white} />
                ) : (
                  <Text style={styles.modalDeleteText}>Gửi báo cáo</Text>
                )}
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surface.white,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    borderRadius: 18,
    padding: 16,
    gap: 14,
  },
  heading: {
    color: colors.brand.deepGreen,
    fontFamily: SERIF_FONT,
    fontSize: 19,
    fontWeight: '700',
  },
  notice: {
    alignSelf: 'center',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: radii.pill,
    backgroundColor: colors.brand.deepGreen,
    color: colors.surface.white,
    fontSize: 12,
  },
  composerCard: {
    backgroundColor: colors.surface.cream,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    borderRadius: 14,
    padding: 10,
    gap: 8,
  },
  input: {
    minHeight: 68,
    color: colors.text.primary,
    fontSize: 14,
    lineHeight: 20,
    textAlignVertical: 'top',
  },
  composerFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  charCount: {
    color: colors.text.secondary,
    fontSize: 12,
  },
  charCountError: {
    color: colors.semantic.error,
    fontWeight: '700',
  },
  limitWarningText: {
    color: colors.semantic.error,
    fontSize: 12,
    fontWeight: '600',
  },
  modalError: {
    color: colors.semantic.error,
    fontSize: 12.5,
    fontWeight: '600',
    marginTop: 6,
  },
  sendBtn: {
    minWidth: 74,
    minHeight: 38,
    paddingHorizontal: 18,
    borderRadius: radii.pill,
    backgroundColor: colors.brand.jadeGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendBtnDisabled: {
    opacity: 0.45,
  },
  sendBtnText: {
    color: colors.surface.white,
    fontSize: 14,
    fontWeight: '700',
  },
  guestPrompt: {
    backgroundColor: colors.surface.cream,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    borderRadius: 14,
    padding: 14,
    gap: 6,
  },
  guestTitle: {
    color: colors.brand.deepGreen,
    fontSize: 15,
    fontWeight: '700',
  },
  guestDesc: {
    color: colors.text.secondary,
    fontSize: 13,
    lineHeight: 19,
  },
  skeletonList: { gap: 12 },
  skeletonRow: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'flex-start',
  },
  skeletonAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.surface.parchment,
  },
  skeletonBody: { flex: 1, gap: 6 },
  skeletonLineShort: {
    width: '40%',
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.surface.parchment,
  },
  skeletonLineFull: {
    width: '92%',
    height: 16,
    borderRadius: 6,
    backgroundColor: colors.surface.parchment,
  },
  stateBox: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    gap: 8,
  },
  emptySubText: {
    color: colors.text.secondary,
    fontSize: 13,
    lineHeight: 19,
    textAlign: 'center',
  },
  retryBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  retryText: {
    color: colors.brand.jadeGreen,
    fontSize: 14,
    fontWeight: '700',
  },
  list: { gap: 12 },
  commentCard: {
    borderTopWidth: 1,
    borderTopColor: colors.border.subtle,
    paddingTop: 12,
    gap: 8,
  },
  commentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.surface.parchment,
  },
  avatarFallback: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitial: {
    color: colors.brand.deepGreen,
    fontSize: 14,
    fontWeight: '700',
  },
  authorNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'wrap',
  },
  authorName: {
    color: colors.brand.deepGreen,
    fontSize: 14,
    fontWeight: '700',
  },
  artisanBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: colors.brand.goldSoft,
    borderRadius: radii.pill,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  artisanBadgeText: {
    color: colors.brand.deepGreen,
    fontSize: 10.5,
    fontWeight: '700',
  },
  timestamp: {
    color: colors.text.secondary,
    fontSize: 11.5,
    marginTop: 2,
  },
  commentBody: {
    color: colors.text.primary,
    fontSize: 14.5,
    lineHeight: 21,
  },
  actionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 14,
    marginTop: 2,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    minHeight: 32,
    paddingVertical: 4,
  },
  editActionText: {
    color: colors.brand.jadeGreen,
    fontSize: 12.5,
    fontWeight: '600',
  },
  deleteActionText: {
    color: colors.semantic.error,
    fontSize: 12.5,
    fontWeight: '600',
  },
  reportActionText: {
    color: colors.text.secondary,
    fontSize: 12.5,
    fontWeight: '500',
  },
  reportedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    minHeight: 32,
  },
  reportedText: {
    color: colors.text.secondary,
    fontSize: 12,
    fontStyle: 'italic',
  },
  editBox: {
    backgroundColor: colors.surface.cream,
    borderWidth: 1,
    borderColor: colors.brand.jadeGreen,
    borderRadius: 12,
    padding: 10,
    gap: 8,
  },
  editInput: {
    minHeight: 56,
    color: colors.text.primary,
    fontSize: 14,
    lineHeight: 20,
    textAlignVertical: 'top',
  },
  editFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  editButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  cancelSmallBtn: {
    minHeight: 34,
    paddingHorizontal: 14,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    backgroundColor: colors.surface.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelSmallText: {
    color: colors.brand.deepGreen,
    fontSize: 13,
    fontWeight: '600',
  },
  saveSmallBtn: {
    minHeight: 34,
    minWidth: 64,
    paddingHorizontal: 14,
    borderRadius: radii.pill,
    backgroundColor: colors.brand.jadeGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveSmallText: {
    color: colors.surface.white,
    fontSize: 13,
    fontWeight: '700',
  },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(24, 63, 50, 0.55)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  modalCard: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: colors.surface.white,
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: colors.border.subtle,
  },
  modalTitle: {
    color: colors.brand.deepGreen,
    fontFamily: SERIF_FONT,
    fontSize: 18,
    fontWeight: '700',
  },
  modalDesc: {
    color: colors.text.secondary,
    fontSize: 13,
    lineHeight: 19,
    marginTop: 6,
  },
  reasonList: {
    marginTop: 12,
    gap: 8,
  },
  reasonItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    backgroundColor: colors.surface.white,
  },
  reasonItemSelected: {
    borderColor: colors.brand.jadeGreen,
    backgroundColor: colors.surface.cream,
  },
  reasonLabel: {
    flex: 1,
    color: colors.text.primary,
    fontSize: 13.5,
  },
  reasonLabelSelected: {
    color: colors.brand.deepGreen,
    fontWeight: '600',
  },
  reportInput: {
    marginTop: 12,
    minHeight: 68,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    borderRadius: 12,
    backgroundColor: colors.surface.cream,
    color: colors.text.primary,
    fontSize: 13.5,
    padding: 10,
    textAlignVertical: 'top',
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    marginTop: 16,
  },
  modalCancelBtn: {
    minHeight: 42,
    paddingHorizontal: 18,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    backgroundColor: colors.surface.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalCancelText: {
    color: colors.brand.deepGreen,
    fontSize: 14,
    fontWeight: '600',
  },
  modalDeleteBtn: {
    minHeight: 42,
    minWidth: 92,
    paddingHorizontal: 18,
    borderRadius: radii.pill,
    backgroundColor: colors.semantic.error,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalDeleteText: {
    color: colors.surface.white,
    fontSize: 14,
    fontWeight: '700',
  },
});
