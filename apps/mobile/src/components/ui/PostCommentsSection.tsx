import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Modal,
  Platform,
  Pressable,
  ScrollView,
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
  type CommentSortOrder,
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

const QUICK_COMMENT_PROMPTS = [
  'Giờ mở cửa thế nào ạ?',
  'Trải nghiệm tuyệt vời quá!',
  'Đường đi có dễ không ạ?',
];

export interface PostCommentsSectionProps {
  postId: string;
  postAuthorId?: string;
  initialCount?: number;
  disabled?: boolean;
  autoFocusComposer?: boolean;
  mode?: 'inline' | 'sheet';
  onCountChange?: (nextCount: number) => void;
  onBeforeAuthPrompt?: () => void;
}

interface ReplyTarget {
  parentId: string;
  targetCommentId: string;
  authorName: string;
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

function findCommentInTree(
  comments: PostComment[],
  commentId: string | null
): PostComment | null {
  if (!commentId) return null;
  for (const comment of comments) {
    if (comment.id === commentId) return comment;
    if (comment.replies) {
      const found = comment.replies.find((reply) => reply.id === commentId);
      if (found) return found;
    }
  }
  return null;
}

export function PostCommentsSection({
  postId,
  postAuthorId,
  initialCount = 0,
  disabled = false,
  autoFocusComposer = false,
  mode = 'inline',
  onCountChange,
  onBeforeAuthPrompt,
}: PostCommentsSectionProps) {
  const queryClient = useQueryClient();
  const { isAuthenticated, activeRole, user, requireAuth } = useMobileStore();
  const theme = useAppTheme();
  const { width, isSmallPhone, isTablet } = useResponsive();
  const composerInputRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const inlineReplyInputRef =
    useRef<React.ComponentRef<typeof TextInput>>(null);

  const [sort, setSort] = useState<CommentSortOrder>('newest');
  const commentsQuery = usePostCommentsQuery(postId, !disabled, sort);
  const createMutation = useCreateCommentMutation(postId);
  const updateMutation = useUpdateCommentMutation(postId);
  const deleteMutation = useDeleteCommentMutation(postId);
  const reportMutation = useReportCommentMutation(postId);

  const [draft, setDraft] = useState('');
  const [isComposerFocused, setIsComposerFocused] = useState(false);
  const [replyDraft, setReplyDraft] = useState('');
  const [isInlineReplyFocused, setIsInlineReplyFocused] = useState(false);
  const [replyTarget, setReplyTarget] = useState<ReplyTarget | null>(null);
  const [expandedThreads, setExpandedThreads] = useState<Record<string, boolean>>({});
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<PostComment | null>(null);
  const [reportTarget, setReportTarget] = useState<PostComment | null>(null);
  const [reportReason, setReportReason] = useState<CommentReportReason | null>(
    null
  );
  const [reportNote, setReportNote] = useState('');
  const [reportError, setReportError] = useState('');
  const [notice, setNotice] = useState<{ text: string; isError?: boolean } | null>(
    null
  );

  const isSheet = mode === 'sheet';
  const modalMaxWidth = Math.min(width - 32, isTablet ? 460 : 380);
  const bodyTextColor = theme.isDark ? theme.textPrimary : colors.text.primary;
  const bubbleBg = theme.isDark ? theme.surfaceMuted : colors.surface.parchment;

  useEffect(() => {
    if (!disabled) {
      void commentsQuery.refetch();
    }
    // Refetch comments when auth state changes so isOwner/hasReported stay accurate
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated, disabled]);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(null), 2600);
    return () => clearTimeout(timer);
  }, [notice]);

  const pages = commentsQuery.data?.pages ?? [];
  const comments = pages.flatMap((page) => page.comments);
  const fetchedTotal = pages[0]?.meta.total;
  const totalCount = fetchedTotal ?? initialCount;
  const onCountChangeRef = useRef(onCountChange);
  const lastReportedTotalRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    onCountChangeRef.current = onCountChange;
  }, [onCountChange]);

  useEffect(() => {
    if (
      fetchedTotal !== undefined &&
      fetchedTotal !== lastReportedTotalRef.current
    ) {
      lastReportedTotalRef.current = fetchedTotal;
      onCountChangeRef.current?.(fetchedTotal);
    }
  }, [fetchedTotal]);

  const trimmedDraft = draft.trim();
  const draftOverLimit = trimmedDraft.length > COMMENT_MAX_LENGTH;
  const canSubmitDraft =
    trimmedDraft.length > 0 && !draftOverLimit && !createMutation.isPending;

  const trimmedReplyDraft = replyDraft.trim();
  const replyDraftOverLimit = trimmedReplyDraft.length > COMMENT_MAX_LENGTH;
  const canSubmitInlineReply =
    Boolean(replyTarget) &&
    trimmedReplyDraft.length > 0 &&
    !replyDraftOverLimit &&
    !createMutation.isPending;

  const trimmedEdit = editText.trim();
  const editOverLimit = trimmedEdit.length > COMMENT_MAX_LENGTH;
  const editingComment = findCommentInTree(comments, editingId);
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

  const showNotice = (text: string, isError = false) => {
    setNotice({ text, isError });
  };

  const handleGuestLogin = () => {
    onBeforeAuthPrompt?.();
    requireAuth(
      'Đăng nhập để viết bình luận, trả lời thảo luận và trao đổi kinh nghiệm cùng cộng đồng làng nghề.',
      () => void commentsQuery.refetch(),
      'Đăng nhập để bình luận'
    );
  };

  const handleStartReply = (comment: PostComment) => {
    if (!isAuthenticated) {
      handleGuestLogin();
      return;
    }
    const rootParentId = comment.parentId ?? comment.id;
    setReplyTarget({
      parentId: rootParentId,
      targetCommentId: comment.id,
      authorName: comment.author.fullName,
    });
    setExpandedThreads((prev) => ({ ...prev, [rootParentId]: true }));
    if (isSheet) {
      setTimeout(() => {
        composerInputRef.current?.focus();
      }, 60);
    } else {
      setReplyDraft('');
      setTimeout(() => {
        inlineReplyInputRef.current?.focus();
      }, 80);
    }
  };

  const handleSubmitComment = async () => {
    if (!canSubmitDraft) return;
    const targetParentId = isSheet ? replyTarget?.parentId : undefined;
    try {
      const result = await createMutation.mutateAsync({
        content: trimmedDraft,
        parentId: targetParentId,
      });
      setDraft('');
      if (isSheet && targetParentId) {
        setReplyTarget(null);
        setExpandedThreads((prev) => ({ ...prev, [targetParentId]: true }));
      }
      onCountChange?.(result.commentsCount);
      showNotice(targetParentId ? 'Đã gửi phản hồi.' : 'Đã gửi bình luận.');
    } catch (error) {
      showNotice(
        error instanceof Error
          ? error.message
          : 'Không thể gửi bình luận. Vui lòng thử lại.',
        true
      );
    }
  };

  const handleSubmitInlineReply = async () => {
    if (!canSubmitInlineReply || !replyTarget) return;
    const targetParentId = replyTarget.parentId;
    try {
      const result = await createMutation.mutateAsync({
        content: trimmedReplyDraft,
        parentId: targetParentId,
      });
      setReplyDraft('');
      setReplyTarget(null);
      setExpandedThreads((prev) => ({ ...prev, [targetParentId]: true }));
      onCountChange?.(result.commentsCount);
      showNotice('Đã gửi phản hồi.');
    } catch (error) {
      showNotice(
        error instanceof Error
          ? error.message
          : 'Không thể gửi phản hồi. Vui lòng thử lại.',
        true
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
      showNotice('Đã cập nhật bình luận.');
    } catch (error) {
      if (isAppApiError(error) && error.statusCode === 404) {
        setEditingId(null);
        setEditText('');
        void commentsQuery.refetch();
        showNotice('Bình luận không còn tồn tại.', true);
        return;
      }
      showNotice(
        error instanceof Error
          ? error.message
          : 'Không thể cập nhật bình luận. Vui lòng thử lại.',
        true
      );
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget || deleteMutation.isPending) return;
    try {
      const result = await deleteMutation.mutateAsync(deleteTarget.id);
      if (editingId === deleteTarget.id) {
        setEditingId(null);
        setEditText('');
      }
      if (replyTarget?.parentId === deleteTarget.id) {
        setReplyTarget(null);
      }
      setDeleteTarget(null);
      onCountChange?.(result.commentsCount);
      showNotice('Đã xóa bình luận.');
    } catch (error) {
      setDeleteTarget(null);
      if (isAppApiError(error) && error.statusCode === 404) {
        void commentsQuery.refetch();
        showNotice('Bình luận không còn tồn tại.', true);
        return;
      }
      showNotice(
        error instanceof Error
          ? error.message
          : 'Không thể xóa bình luận. Vui lòng thử lại.',
        true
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
      showNotice('Đã ghi nhận báo cáo vi phạm. Quản trị viên sẽ xem xét.');
    } catch (error) {
      if (isAppApiError(error) && error.statusCode === 409) {
        queryClient.setQueriesData<InfiniteData<CommentsPageResult>>(
          { queryKey: queryKeys.comments.byPost(postId) },
          (data) =>
            data
              ? {
                  ...data,
                  pages: data.pages.map((page) => ({
                    ...page,
                    comments: page.comments.map((comment) => ({
                      ...comment,
                      hasReported:
                        comment.id === targetCommentId
                          ? true
                          : comment.hasReported,
                      replies: comment.replies?.map((reply) =>
                        reply.id === targetCommentId
                          ? { ...reply, hasReported: true }
                          : reply
                      ),
                    })),
                  })),
                }
              : data
        );
        handleCloseReport();
        showNotice('Bạn đã báo cáo bình luận này trước đó.');
        return;
      }
      if (isAppApiError(error) && error.statusCode === 404) {
        handleCloseReport();
        void commentsQuery.refetch();
        showNotice('Bình luận này đã bị xóa.', true);
        return;
      }
      setReportError(
        error instanceof Error
          ? error.message
          : 'Không thể gửi báo cáo. Vui lòng thử lại.'
      );
    }
  };

  const renderCommentBubble = (comment: PostComment, isReply = false) => {
    const isEditingThis = editingId === comment.id;
    const isPostAuthor = Boolean(postAuthorId && comment.author.id === postAuthorId);
    const isReplyingToThis = replyTarget?.targetCommentId === comment.id;
    const avatarSize = isReply ? 28 : 36;

    return (
      <View
        key={comment.id}
        style={[styles.fbRow, isReply && styles.fbReplyRow]}
      >
        {comment.author.avatarUrl ? (
          <Image
            source={{ uri: comment.author.avatarUrl }}
            style={[
              styles.avatar,
              {
                width: avatarSize,
                height: avatarSize,
                borderRadius: avatarSize / 2,
              },
              comment.author.isVerifiedArtisan && styles.artisanAvatarRing,
            ]}
          />
        ) : (
          <View
            style={[
              styles.avatar,
              styles.avatarFallback,
              {
                width: avatarSize,
                height: avatarSize,
                borderRadius: avatarSize / 2,
                backgroundColor: theme.surfaceMuted,
              },
              comment.author.isVerifiedArtisan && styles.artisanAvatarRing,
            ]}
          >
            <Text
              style={[
                styles.avatarInitial,
                {
                  color: theme.textPrimary,
                  fontSize: isReply ? 12 : 14,
                },
              ]}
            >
              {comment.author.fullName.slice(0, 1).toUpperCase()}
            </Text>
          </View>
        )}

        <View style={styles.fbBubbleCol}>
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
                style={[
                  styles.editInput,
                  { color: bodyTextColor },
                  Platform.OS === 'web' && styles.webInputNoOutline,
                ]}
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
                      !canSaveEdit && styles.btnDisabled,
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
            <View
              style={[
                styles.fbBubble,
                { backgroundColor: bubbleBg },
                comment.author.isVerifiedArtisan && styles.fbBubbleArtisan,
                isReplyingToThis && styles.fbBubbleReplying,
              ]}
            >
              <View style={styles.authorNameRow}>
                <Text
                  style={[
                    styles.authorName,
                    { color: theme.textPrimary },
                    isReply && styles.authorNameReply,
                  ]}
                >
                  {comment.author.fullName}
                </Text>
                {comment.author.isVerifiedArtisan ? (
                  <View style={styles.artisanBadge}>
                    <Ionicons name="star" size={10} color={colors.brand.gold} />
                    <Text style={styles.artisanBadgeText}>
                      Nghệ nhân xác thực
                    </Text>
                  </View>
                ) : null}
                {isPostAuthor ? (
                  <View style={styles.postAuthorBadge}>
                    <Text style={styles.postAuthorBadgeText}>Tác giả</Text>
                  </View>
                ) : null}
              </View>
              <Text
                style={[
                  styles.commentBody,
                  { color: bodyTextColor },
                  isReply && styles.commentBodyReply,
                ]}
              >
                {comment.content}
              </Text>
            </View>
          )}

          {!isEditingThis ? (
            <View style={styles.fbMetaRow}>
              <Text style={[styles.timestamp, { color: theme.textSecondary }]}>
                {formatRelativeTime(comment.createdAt)}
              </Text>

              {comment.isEdited ? (
                <Text style={[styles.editedDot, { color: theme.textSecondary }]}>
                  · Đã chỉnh sửa
                </Text>
              ) : null}

              {isAuthenticated ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Trả lời bình luận của ${comment.author.fullName}`}
                  onPress={() => handleStartReply(comment)}
                  hitSlop={6}
                  style={styles.fbMetaAction}
                >
                  <Text style={styles.replyActionText}>Trả lời</Text>
                </Pressable>
              ) : null}

              {isAuthenticated ? (
                comment.isOwner ? (
                  <>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel="Chỉnh sửa bình luận"
                      onPress={() => handleStartEdit(comment)}
                      hitSlop={6}
                      style={styles.fbMetaAction}
                    >
                      <Text style={styles.editActionText}>Chỉnh sửa</Text>
                    </Pressable>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel="Xóa bình luận"
                      onPress={() => setDeleteTarget(comment)}
                      hitSlop={6}
                      style={styles.fbMetaAction}
                    >
                      <Text style={styles.deleteActionText}>Xóa</Text>
                    </Pressable>
                  </>
                ) : activeRole === 'admin' ? (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Xóa bình luận vi phạm"
                    onPress={() => setDeleteTarget(comment)}
                    hitSlop={6}
                    style={styles.fbMetaAction}
                  >
                    <Text style={styles.deleteActionText}>Xóa</Text>
                  </Pressable>
                ) : comment.hasReported ? (
                  <View style={styles.reportedBadge}>
                    <Ionicons
                      name="checkmark-circle-outline"
                      size={13}
                      color={colors.text.secondary}
                    />
                    <Text style={styles.reportedText}>Đã báo cáo</Text>
                  </View>
                ) : (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Báo cáo vi phạm bình luận"
                    onPress={() => handleOpenReport(comment)}
                    hitSlop={6}
                    style={styles.fbMetaAction}
                  >
                    <Text style={styles.reportActionText}>Báo cáo vi phạm</Text>
                  </Pressable>
                )
              ) : null}
            </View>
          ) : null}
        </View>
      </View>
    );
  };

  const renderComposer = () => {
    if (disabled) return null;

    if (!isAuthenticated) {
      return (
        <View
          style={[
            styles.guestBar,
            isSheet && styles.sheetComposerDock,
            {
              backgroundColor: theme.surface,
              borderColor: theme.border,
            },
          ]}
        >
          <View style={styles.guestBarTextCol}>
            <Text style={[styles.guestTitle, { color: theme.textPrimary }]}>
              Đăng nhập để bình luận
            </Text>
            <Text
              style={[styles.guestDesc, { color: theme.textSecondary }]}
              numberOfLines={2}
            >
              Đặt câu hỏi tham quan hoặc chia sẻ trải nghiệm cùng cộng đồng.
            </Text>
          </View>
          <PrimaryButton
            label="Đăng nhập để bình luận"
            onPress={handleGuestLogin}
            style={isSheet ? styles.guestSheetBtn : styles.guestInlineBtn}
          />
        </View>
      );
    }

    return (
      <View
        style={[
          styles.fbComposerWrap,
          isSheet && [
            styles.sheetComposerDock,
            {
              backgroundColor: theme.surfaceCard,
              borderTopColor: theme.border,
            },
          ],
        ]}
      >
        {isSheet && replyTarget ? (
          <View style={styles.replyBanner}>
            <Ionicons
              name="return-down-forward"
              size={14}
              color={colors.brand.jadeGreen}
            />
            <Text style={styles.replyBannerText} numberOfLines={1}>
              Đang trả lời{' '}
              <Text style={{ fontWeight: '700' }}>{replyTarget.authorName}</Text>
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Hủy trả lời"
              onPress={() => setReplyTarget(null)}
              hitSlop={8}
            >
              <Ionicons
                name="close-circle"
                size={17}
                color={colors.text.secondary}
              />
            </Pressable>
          </View>
        ) : trimmedDraft.length === 0 ? (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.quickPromptsRow}
            keyboardShouldPersistTaps="handled"
          >
            {QUICK_COMMENT_PROMPTS.map((prompt) => (
              <Pressable
                key={prompt}
                accessibilityRole="button"
                onPress={() => {
                  setDraft(prompt);
                  composerInputRef.current?.focus();
                }}
                style={({ pressed }) => [
                  styles.quickPromptChip,
                  {
                    backgroundColor: theme.surface,
                    borderColor: theme.border,
                  },
                  pressed && { opacity: 0.75 },
                ]}
              >
                <Text
                  style={[
                    styles.quickPromptText,
                    { color: theme.textSecondary },
                  ]}
                >
                  {prompt}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
        ) : null}

        <View style={styles.fbComposerRow}>
          {user.avatar_url ? (
            <Image
              source={{ uri: user.avatar_url }}
              style={styles.composerAvatar}
            />
          ) : (
            <View
              style={[
                styles.composerAvatar,
                styles.avatarFallback,
                { backgroundColor: theme.surfaceMuted },
              ]}
            >
              <Text
                style={[styles.composerInitials, { color: theme.textPrimary }]}
              >
                {user.avatar_initials}
              </Text>
            </View>
          )}

          <View
            style={[
              styles.fbInputPill,
              {
                backgroundColor: isComposerFocused
                  ? theme.surfaceCard
                  : theme.surface,
                borderColor: draftOverLimit
                  ? colors.semantic.error
                  : isComposerFocused
                  ? colors.brand.jadeGreen
                  : theme.border,
              },
              isComposerFocused &&
                !draftOverLimit &&
                styles.fbInputPillFocused,
              isComposerFocused &&
                draftOverLimit &&
                styles.fbInputPillErrorFocused,
            ]}
          >
            <TextInput
              ref={composerInputRef}
              accessibilityLabel="Ô nhập bình luận mới"
              autoFocus={autoFocusComposer}
              multiline
              placeholder={
                isSheet && replyTarget
                  ? `Trả lời ${replyTarget.authorName}...`
                  : 'Viết bình luận công khai...'
              }
              placeholderTextColor={theme.textSecondary}
              value={draft}
              onChangeText={setDraft}
              onFocus={() => setIsComposerFocused(true)}
              onBlur={() => setIsComposerFocused(false)}
              editable={!createMutation.isPending}
              style={[
                styles.fbInput,
                { color: bodyTextColor },
                Platform.OS === 'web' && styles.webInputNoOutline,
              ]}
            />

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Gửi bình luận"
              disabled={!canSubmitDraft}
              onPress={() => void handleSubmitComment()}
              style={({ pressed }) => [
                styles.fbSendCircle,
                !canSubmitDraft && styles.fbSendCircleDisabled,
                pressed && canSubmitDraft && { opacity: 0.85 },
              ]}
            >
              {createMutation.isPending ? (
                <ActivityIndicator size="small" color={colors.surface.white} />
              ) : (
                <Ionicons name="send" size={16} color={colors.surface.white} />
              )}
            </Pressable>
          </View>
        </View>

        {trimmedDraft.length > 0 ? (
          <View style={styles.composerSubMeta}>
            {draftOverLimit ? (
              <Text style={styles.limitWarningText}>
                Bình luận tối đa {COMMENT_MAX_LENGTH} ký tự.
              </Text>
            ) : (
              <Text style={[styles.hintText, { color: theme.textSecondary }]}>
                {isSheet && replyTarget
                  ? 'Phản hồi hiển thị trực tiếp dưới bình luận gốc'
                  : 'Chia sẻ trải nghiệm hoặc hỏi kinh nghiệm làng nghề'}
              </Text>
            )}
            <Text
              style={[
                styles.charCount,
                { color: theme.textSecondary },
                draftOverLimit && styles.charCountError,
              ]}
            >
              {trimmedDraft.length}/{COMMENT_MAX_LENGTH}
            </Text>
          </View>
        ) : null}
      </View>
    );
  };

  const renderInlineReplyComposer = (parentCommentId: string) => {
    if (
      isSheet ||
      !isAuthenticated ||
      replyTarget?.parentId !== parentCommentId
    ) {
      return null;
    }

    return (
      <View style={styles.inlineReplyWrap}>
        <View style={styles.inlineReplyHeader}>
          <Ionicons
            name="return-down-forward"
            size={13}
            color={colors.brand.jadeGreen}
          />
          <Text style={styles.inlineReplyLabel} numberOfLines={1}>
            Trả lời{' '}
            <Text style={{ fontWeight: '700' }}>{replyTarget.authorName}</Text>
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Hủy trả lời"
            onPress={() => {
              setReplyTarget(null);
              setReplyDraft('');
            }}
            hitSlop={8}
          >
            <Ionicons
              name="close-circle"
              size={16}
              color={colors.text.secondary}
            />
          </Pressable>
        </View>

        <View style={styles.inlineReplyRow}>
          {user.avatar_url ? (
            <Image
              source={{ uri: user.avatar_url }}
              style={styles.inlineReplyAvatar}
            />
          ) : (
            <View
              style={[
                styles.inlineReplyAvatar,
                styles.avatarFallback,
                { backgroundColor: theme.surfaceMuted },
              ]}
            >
              <Text
                style={[styles.inlineReplyInitials, { color: theme.textPrimary }]}
              >
                {user.avatar_initials}
              </Text>
            </View>
          )}

          <View
            style={[
              styles.inlineReplyPill,
              {
                backgroundColor: isInlineReplyFocused
                  ? theme.surfaceCard
                  : theme.surface,
                borderColor: replyDraftOverLimit
                  ? colors.semantic.error
                  : isInlineReplyFocused
                  ? colors.brand.jadeGreen
                  : theme.border,
              },
              isInlineReplyFocused &&
                !replyDraftOverLimit &&
                styles.fbInputPillFocused,
              isInlineReplyFocused &&
                replyDraftOverLimit &&
                styles.fbInputPillErrorFocused,
            ]}
          >
            <TextInput
              ref={inlineReplyInputRef}
              accessibilityLabel={`Nhập phản hồi cho ${replyTarget.authorName}`}
              multiline
              placeholder={`Viết phản hồi cho ${replyTarget.authorName}...`}
              placeholderTextColor={theme.textSecondary}
              value={replyDraft}
              onChangeText={setReplyDraft}
              onFocus={() => setIsInlineReplyFocused(true)}
              onBlur={() => setIsInlineReplyFocused(false)}
              editable={!createMutation.isPending}
              style={[
                styles.inlineReplyInput,
                { color: bodyTextColor },
                Platform.OS === 'web' && styles.webInputNoOutline,
              ]}
            />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Gửi phản hồi"
              disabled={!canSubmitInlineReply}
              onPress={() => void handleSubmitInlineReply()}
              style={({ pressed }) => [
                styles.inlineSendCircle,
                !canSubmitInlineReply && styles.fbSendCircleDisabled,
                pressed && canSubmitInlineReply && { opacity: 0.85 },
              ]}
            >
              {createMutation.isPending ? (
                <ActivityIndicator size="small" color={colors.surface.white} />
              ) : (
                <Ionicons name="send" size={14} color={colors.surface.white} />
              )}
            </Pressable>
          </View>
        </View>

        {trimmedReplyDraft.length > 0 ? (
          <View style={styles.inlineReplyMeta}>
            {replyDraftOverLimit ? (
              <Text style={styles.limitWarningText}>
                Phản hồi tối đa {COMMENT_MAX_LENGTH} ký tự.
              </Text>
            ) : (
              <View />
            )}
            <Text
              style={[
                styles.charCount,
                { color: theme.textSecondary },
                replyDraftOverLimit && styles.charCountError,
              ]}
            >
              {trimmedReplyDraft.length}/{COMMENT_MAX_LENGTH}
            </Text>
          </View>
        ) : null}
      </View>
    );
  };

  const renderCommentsListContent = () => {
    if (disabled) {
      return (
        <View style={styles.stateBox}>
          <Ionicons
            name="chatbubbles-outline"
            size={28}
            color={colors.text.secondary}
          />
          <Text style={[styles.emptySubText, { color: theme.textSecondary }]}>
            Bài viết mẫu chỉ hỗ trợ xem trước; hãy mở bài viết đã xuất bản từ
            máy chủ để thảo luận.
          </Text>
        </View>
      );
    }

    if (commentsQuery.isLoading) {
      return (
        <View style={styles.skeletonList}>
          {[0, 1, 2].map((key) => (
            <View key={key} style={styles.skeletonRow}>
              <View style={styles.skeletonAvatar} />
              <View style={styles.skeletonBubble}>
                <View style={styles.skeletonLineShort} />
                <View style={styles.skeletonLineFull} />
              </View>
            </View>
          ))}
        </View>
      );
    }

    if (commentsQuery.isError) {
      return (
        <View style={styles.stateBox}>
          <Ionicons
            name="alert-circle-outline"
            size={28}
            color={colors.semantic.error}
          />
          <Text style={[styles.emptySubText, { color: theme.textSecondary }]}>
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
      );
    }

    if (comments.length === 0) {
      return (
        <View style={styles.stateBox}>
          <View style={styles.emptyIconCircle}>
            <Ionicons
              name="chatbubbles-outline"
              size={28}
              color={colors.brand.jadeGreen}
            />
          </View>
          <Text style={[styles.emptyTitle, { color: theme.textPrimary }]}>
            Chưa có bình luận nào
          </Text>
          <Text style={[styles.emptySubText, { color: theme.textSecondary }]}>
            Hãy là người đầu tiên đặt câu hỏi hoặc chia sẻ kinh nghiệm tham quan
            làng nghề!
          </Text>
        </View>
      );
    }

    return (
      <View style={styles.list}>
        {comments.map((comment) => {
          const replies = comment.replies ?? [];
          const hasReplies = replies.length > 0;
          const isInlineReplyingHere =
            !isSheet && replyTarget?.parentId === comment.id;
          const isExpanded =
            isInlineReplyingHere ||
            (expandedThreads[comment.id] ?? replies.length <= 2);

          return (
            <View key={comment.id} style={styles.threadGroup}>
              {renderCommentBubble(comment, false)}

              {hasReplies || isInlineReplyingHere ? (
                <View style={styles.repliesWrap}>
                  {hasReplies && !isExpanded ? (
                    <Pressable
                      accessibilityRole="button"
                      onPress={() =>
                        setExpandedThreads((prev) => ({
                          ...prev,
                          [comment.id]: true,
                        }))
                      }
                      style={styles.repliesToggleBtn}
                    >
                      <Ionicons
                        name="return-down-forward"
                        size={15}
                        color={colors.brand.jadeGreen}
                      />
                      <Text style={styles.repliesToggleText}>
                        Xem {replies.length} phản hồi
                      </Text>
                    </Pressable>
                  ) : (
                    <>
                      <View style={styles.repliesConnector}>
                        {replies.map((reply) =>
                          renderCommentBubble(reply, true)
                        )}
                        {renderInlineReplyComposer(comment.id)}
                      </View>
                      {replies.length > 2 && !isInlineReplyingHere ? (
                        <Pressable
                          accessibilityRole="button"
                          onPress={() =>
                            setExpandedThreads((prev) => ({
                              ...prev,
                              [comment.id]: false,
                            }))
                          }
                          style={styles.repliesToggleBtn}
                        >
                          <Text style={styles.repliesHideText}>
                            Ẩn bớt phản hồi
                          </Text>
                        </Pressable>
                      ) : null}
                    </>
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
    );
  };

  const renderHeaderRow = () => (
    <View style={styles.headerRow}>
      <View style={styles.headingLeft}>
        <Text style={[styles.heading, { color: theme.textPrimary }]}>
          Bình luận
        </Text>
        <View style={styles.countPill}>
          <Text style={styles.countPillText}>{totalCount}</Text>
        </View>
      </View>

      {!disabled ? (
        <View
          style={[
            styles.sortSwitch,
            { backgroundColor: theme.isDark ? theme.surfaceMuted : colors.surface.parchment },
          ]}
        >
          {(
            [
              ['newest', 'Mới nhất'],
              ['oldest', 'Cũ nhất'],
            ] as const
          ).map(([key, label]) => {
            const active = sort === key;
            return (
              <Pressable
                key={key}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                onPress={() => setSort(key)}
                style={[
                  styles.sortPill,
                  active && [
                    styles.sortPillActive,
                    { backgroundColor: theme.surfaceCard },
                  ],
                ]}
              >
                <Text
                  style={[
                    styles.sortPillText,
                    { color: theme.textSecondary },
                    active && [
                      styles.sortPillTextActive,
                      { color: theme.textPrimary },
                    ],
                  ]}
                >
                  {label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      ) : null}
    </View>
  );

  return (
    <View
      style={[
        isSheet ? styles.sheetBodyContainer : styles.container,
        !isSheet && SOFT_SHADOW,
        !isSheet && {
          backgroundColor: theme.surfaceCard,
          borderColor: theme.border,
          padding: isSmallPhone ? 12 : 16,
        },
      ]}
    >
      {isSheet ? (
        <>
          <View style={styles.sheetSubHeader}>{renderHeaderRow()}</View>
          <ScrollView
            style={styles.sheetScroll}
            contentContainerStyle={styles.sheetScrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {renderCommentsListContent()}
          </ScrollView>
          {renderComposer()}
        </>
      ) : (
        <>
          {renderHeaderRow()}
          {renderComposer()}
          {renderCommentsListContent()}
        </>
      )}

      {/* Non-stretching floating feedback pill */}
      {notice ? (
        <View style={styles.floatingNoticeWrap} pointerEvents="none">
          <View
            accessibilityLiveRegion="polite"
            style={[
              styles.floatingNoticePill,
              SOFT_SHADOW,
              notice.isError && styles.floatingNoticeError,
            ]}
          >
            <Ionicons
              name={notice.isError ? 'alert-circle' : 'checkmark-circle'}
              size={15}
              color={
                notice.isError ? colors.surface.white : colors.brand.gold
              }
            />
            <Text style={styles.floatingNoticeText}>{notice.text}</Text>
          </View>
        </View>
      ) : null}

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
                Platform.OS === 'web' && styles.webInputNoOutline,
              ]}
            />
            <Text
              style={[
                styles.charCount,
                {
                  color: theme.textSecondary,
                  alignSelf: 'flex-end',
                  marginTop: 4,
                },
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
                  !canSubmitReport && styles.btnDisabled,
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
    position: 'relative',
    backgroundColor: colors.surface.white,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    borderRadius: 20,
    padding: 16,
    gap: 14,
  },
  sheetBodyContainer: {
    flex: 1,
    position: 'relative',
  },
  sheetSubHeader: {
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 10,
  },
  sheetScroll: {
    flex: 1,
  },
  sheetScrollContent: {
    paddingHorizontal: 16,
    paddingTop: 4,
    paddingBottom: 24,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    flexWrap: 'wrap',
  },
  headingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  heading: {
    color: colors.brand.deepGreen,
    fontFamily: SERIF_FONT,
    fontSize: 19,
    fontWeight: '700',
  },
  countPill: {
    backgroundColor: colors.surface.jadeTint,
    borderRadius: radii.pill,
    paddingHorizontal: 9,
    paddingVertical: 2,
  },
  countPillText: {
    color: colors.brand.jadeGreen,
    fontSize: 12.5,
    fontWeight: '700',
  },
  sortSwitch: {
    flexDirection: 'row',
    borderRadius: radii.pill,
    padding: 3,
    gap: 2,
  },
  sortPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radii.pill,
  },
  sortPillActive: {
    ...SOFT_SHADOW,
  },
  sortPillText: {
    fontSize: 12,
    fontWeight: '600',
  },
  sortPillTextActive: {
    fontWeight: '700',
  },
  fbComposerWrap: {
    gap: 8,
  },
  sheetComposerDock: {
    borderTopWidth: 1,
    paddingHorizontal: 14,
    paddingTop: 10,
    paddingBottom: 14,
  },
  quickPromptsRow: {
    gap: 7,
    paddingVertical: 2,
  },
  quickPromptChip: {
    borderWidth: 1,
    borderRadius: radii.pill,
    paddingHorizontal: 11,
    paddingVertical: 5,
  },
  quickPromptText: {
    fontSize: 12,
    fontWeight: '500',
  },
  replyBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.surface.jadeTint,
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  replyBannerText: {
    flex: 1,
    fontSize: 12.5,
    color: colors.brand.deepGreen,
  },
  fbComposerRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 9,
  },
  composerAvatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    marginBottom: 4,
  },
  composerInitials: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  fbInputPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-end',
    borderWidth: 1.5,
    borderRadius: 22,
    paddingLeft: 14,
    paddingRight: 5,
    paddingVertical: 4,
    gap: 6,
    minHeight: 44,
  },
  fbInputPillFocused:
    Platform.OS === 'web'
      ? ({
          boxShadow: '0 0 0 3px rgba(23, 99, 75, 0.16)',
        } as object)
      : {
          shadowColor: colors.brand.jadeGreen,
          shadowOpacity: 0.18,
          shadowRadius: 6,
          shadowOffset: { width: 0, height: 1 },
          elevation: 2,
        },
  fbInputPillErrorFocused:
    Platform.OS === 'web'
      ? ({
          boxShadow: '0 0 0 3px rgba(192, 57, 43, 0.18)',
        } as object)
      : {},
  webInputNoOutline:
    Platform.OS === 'web'
      ? ({
          outlineStyle: 'none',
          outlineWidth: 0,
        } as object)
      : {},
  fbInput: {
    flex: 1,
    minHeight: 34,
    maxHeight: 112,
    fontSize: 14.5,
    lineHeight: 20,
    paddingVertical: 6,
    textAlignVertical: 'center',
  },
  fbSendCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.brand.jadeGreen,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 1,
  },
  fbSendCircleDisabled: {
    backgroundColor: 'rgba(23, 99, 75, 0.35)',
  },
  composerSubMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingLeft: 44,
    gap: 8,
  },
  hintText: {
    fontSize: 11.5,
    flex: 1,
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
  guestBar: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 14,
    gap: 10,
  },
  guestBarTextCol: {
    gap: 3,
  },
  guestTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  guestDesc: {
    fontSize: 13,
    lineHeight: 19,
  },
  guestInlineBtn: {
    alignSelf: 'flex-start',
    paddingHorizontal: 18,
  },
  guestSheetBtn: {
    width: '100%',
  },
  skeletonList: { gap: 14 },
  skeletonRow: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'flex-start',
  },
  skeletonAvatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.surface.parchment,
  },
  skeletonBubble: {
    flex: 1,
    borderRadius: 18,
    padding: 12,
    gap: 7,
    backgroundColor: colors.surface.parchment,
  },
  skeletonLineShort: {
    width: '38%',
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.border.subtle,
  },
  skeletonLineFull: {
    width: '88%',
    height: 14,
    borderRadius: 6,
    backgroundColor: colors.border.subtle,
  },
  stateBox: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 26,
    paddingHorizontal: 14,
    gap: 8,
  },
  emptyIconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.surface.parchment,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  emptyTitle: {
    fontSize: 15.5,
    fontWeight: '700',
    textAlign: 'center',
  },
  emptySubText: {
    color: colors.text.secondary,
    fontSize: 13.5,
    lineHeight: 20,
    textAlign: 'center',
  },
  retryBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: radii.pill,
    backgroundColor: colors.brand.jadeGreen,
    marginTop: 4,
  },
  retryText: {
    color: colors.surface.white,
    fontSize: 13,
    fontWeight: '700',
  },
  list: { gap: 14 },
  threadGroup: { gap: 8 },
  fbRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 9,
  },
  fbReplyRow: {
    gap: 8,
  },
  avatar: {
    backgroundColor: colors.surface.parchment,
    marginTop: 2,
  },
  artisanAvatarRing: {
    borderWidth: 1.8,
    borderColor: colors.brand.gold,
  },
  avatarFallback: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitial: {
    fontWeight: '700',
  },
  fbBubbleCol: {
    flex: 1,
    gap: 4,
  },
  fbBubble: {
    alignSelf: 'flex-start',
    maxWidth: '100%',
    borderRadius: 18,
    paddingHorizontal: 13,
    paddingVertical: 9,
    gap: 4,
  },
  fbBubbleArtisan: {
    borderWidth: 1,
    borderColor: 'rgba(214, 184, 90, 0.55)',
  },
  fbBubbleReplying: {
    borderWidth: 1.2,
    borderColor: colors.brand.jadeGreen,
  },
  authorNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'wrap',
  },
  authorName: {
    fontSize: 14,
    fontWeight: '700',
  },
  authorNameReply: {
    fontSize: 13.5,
  },
  artisanBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: colors.brand.goldSoft,
    borderRadius: radii.pill,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  artisanBadgeText: {
    color: colors.brand.deepGreen,
    fontSize: 10.5,
    fontWeight: '700',
  },
  postAuthorBadge: {
    backgroundColor: colors.surface.jadeTint,
    borderRadius: radii.pill,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  postAuthorBadgeText: {
    color: colors.brand.jadeGreen,
    fontSize: 10.5,
    fontWeight: '700',
  },
  commentBody: {
    fontSize: 15,
    lineHeight: 21,
  },
  commentBodyReply: {
    fontSize: 14.5,
    lineHeight: 20,
  },
  fbMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    columnGap: 8,
    rowGap: 2,
    paddingLeft: 6,
  },
  timestamp: {
    fontSize: 12,
    fontWeight: '500',
  },
  editedDot: {
    fontSize: 11.5,
    fontStyle: 'italic',
  },
  fbMetaAction: {
    paddingVertical: 2,
  },
  replyActionText: {
    color: colors.brand.jadeGreen,
    fontSize: 12,
    fontWeight: '700',
  },
  editActionText: {
    color: colors.brand.deepGreen,
    fontSize: 12,
    fontWeight: '600',
  },
  deleteActionText: {
    color: colors.semantic.error,
    fontSize: 12,
    fontWeight: '600',
  },
  reportActionText: {
    color: colors.text.secondary,
    fontSize: 12,
    fontWeight: '600',
  },
  reportedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  reportedText: {
    color: colors.text.secondary,
    fontSize: 12,
    fontStyle: 'italic',
  },
  repliesWrap: {
    marginLeft: 20,
    gap: 8,
  },
  repliesConnector: {
    borderLeftWidth: 2,
    borderLeftColor: 'rgba(214, 184, 90, 0.45)',
    paddingLeft: 10,
    gap: 10,
  },
  inlineReplyWrap: {
    gap: 6,
    paddingTop: 2,
  },
  inlineReplyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingLeft: 2,
  },
  inlineReplyLabel: {
    flex: 1,
    fontSize: 12,
    color: colors.brand.deepGreen,
  },
  inlineReplyRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 7,
  },
  inlineReplyAvatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    marginBottom: 4,
  },
  inlineReplyInitials: {
    fontSize: 11,
    fontWeight: '700',
  },
  inlineReplyPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-end',
    borderWidth: 1.5,
    borderRadius: 20,
    paddingLeft: 12,
    paddingRight: 4,
    paddingVertical: 3,
    gap: 6,
    minHeight: 38,
  },
  inlineReplyInput: {
    flex: 1,
    minHeight: 30,
    maxHeight: 96,
    fontSize: 13.5,
    lineHeight: 19,
    paddingVertical: 5,
    textAlignVertical: 'center',
  },
  inlineSendCircle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: colors.brand.jadeGreen,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 1,
  },
  inlineReplyMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingLeft: 36,
  },
  repliesToggleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingLeft: 12,
    paddingVertical: 3,
  },
  repliesToggleText: {
    color: colors.brand.jadeGreen,
    fontSize: 13,
    fontWeight: '700',
  },
  repliesHideText: {
    color: colors.text.secondary,
    fontSize: 12.5,
    fontWeight: '600',
  },
  editBox: {
    borderWidth: 1.2,
    borderRadius: 16,
    padding: 10,
    gap: 8,
  },
  editInput: {
    minHeight: 54,
    fontSize: 14.5,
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
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelSmallText: {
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
  btnDisabled: {
    opacity: 0.45,
  },
  floatingNoticeWrap: {
    position: 'absolute',
    left: 14,
    right: 14,
    bottom: 78,
    alignItems: 'center',
    zIndex: 40,
  },
  floatingNoticePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radii.pill,
    backgroundColor: colors.brand.deepGreen,
    borderWidth: 1,
    borderColor: 'rgba(214, 184, 90, 0.35)',
  },
  floatingNoticeError: {
    backgroundColor: colors.semantic.error,
    borderColor: 'rgba(255, 255, 255, 0.25)',
  },
  floatingNoticeText: {
    color: colors.surface.white,
    fontSize: 12.5,
    fontWeight: '600',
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
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
  },
  modalTitle: {
    fontFamily: SERIF_FONT,
    fontSize: 18,
    fontWeight: '700',
  },
  modalDesc: {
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
  },
  reasonLabel: {
    flex: 1,
    fontSize: 13.5,
  },
  reportInput: {
    marginTop: 12,
    minHeight: 68,
    borderWidth: 1,
    borderRadius: 12,
    fontSize: 13.5,
    padding: 10,
    textAlignVertical: 'top',
  },
  modalError: {
    color: colors.semantic.error,
    fontSize: 12.5,
    fontWeight: '600',
    marginTop: 6,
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
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalCancelText: {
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
