import React, { useEffect, useMemo, useRef, useState } from 'react';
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
import * as Clipboard from 'expo-clipboard';
import { useQueryClient, type InfiniteData } from '@tanstack/react-query';
import { colors, radii } from '@apex/shared';
import {
  useCommentLikesQuery,
  useCreateCommentMutation,
  useDeleteCommentMutation,
  usePostCommentsQuery,
  useReportCommentMutation,
  useToggleCommentLikeMutation,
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

const SORT_OPTIONS: Array<{
  value: CommentSortOrder;
  label: string;
  desc: string;
}> = [
  {
    value: 'newest',
    label: 'Mới nhất',
    desc: 'Hiển thị các bình luận mới được đăng trước tiên',
  },
  {
    value: 'top',
    label: 'Nổi bật',
    desc: 'Ưu tiên bình luận có nhiều lượt thích nhất',
  },
  {
    value: 'oldest',
    label: 'Cũ nhất',
    desc: 'Hiển thị theo thứ tự thời gian từ đầu đến cuối',
  },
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
  mentionEnabled: boolean;
}

function formatCompactTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Vừa xong';
  const diffMin = Math.floor((Date.now() - date.getTime()) / 60000);
  if (diffMin < 1) return 'Vừa xong';
  if (diffMin < 60) return `${diffMin}p`;
  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) return `${diffHours} giờ`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 30) return `${diffDays} ngày`;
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

function collectKnownAuthorNames(comments: PostComment[]): string[] {
  const set = new Set<string>();
  for (const comment of comments) {
    if (comment.author.fullName) set.add(comment.author.fullName);
    for (const reply of comment.replies ?? []) {
      if (reply.author.fullName) set.add(reply.author.fullName);
    }
  }
  return Array.from(set).sort((a, b) => b.length - a.length);
}

function splitLeadingMention(
  content: string,
  knownNames: string[]
): { mention: string | null; rest: string } {
  if (!content.startsWith('@')) {
    return { mention: null, rest: content };
  }
  for (const name of knownNames) {
    const token = `@${name}`;
    if (
      content === token ||
      content.startsWith(`${token} `) ||
      content.startsWith(`${token}\n`) ||
      content.startsWith(`${token}:`)
    ) {
      return {
        mention: token,
        rest: content.slice(token.length).replace(/^\s+/, ''),
      };
    }
  }
  const fallbackMatch = /^(@[^\s,;!?]{1,32})\s+([\s\S]*)$/.exec(content);
  if (fallbackMatch) {
    return { mention: fallbackMatch[1], rest: fallbackMatch[2] };
  }
  return { mention: null, rest: content };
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
  const [sortSheetOpen, setSortSheetOpen] = useState(false);
  const commentsQuery = usePostCommentsQuery(postId, !disabled, sort);
  const createMutation = useCreateCommentMutation(postId);
  const updateMutation = useUpdateCommentMutation(postId);
  const deleteMutation = useDeleteCommentMutation(postId);
  const likeMutation = useToggleCommentLikeMutation(postId);
  const reportMutation = useReportCommentMutation(postId);

  const [draft, setDraft] = useState('');
  const [composerHeight, setComposerHeight] = useState(34);
  const [isComposerFocused, setIsComposerFocused] = useState(false);
  const [replyDraft, setReplyDraft] = useState('');
  const [inlineReplyHeight, setInlineReplyHeight] = useState(30);
  const [isInlineReplyFocused, setIsInlineReplyFocused] = useState(false);
  const [replyTarget, setReplyTarget] = useState<ReplyTarget | null>(null);
  const [expandedThreads, setExpandedThreads] = useState<Record<string, boolean>>({});
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState('');
  const [menuTarget, setMenuTarget] = useState<PostComment | null>(null);
  const [likesTargetCommentId, setLikesTargetCommentId] = useState<
    string | null
  >(null);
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
  const likesListQuery = useCommentLikesQuery(likesTargetCommentId);

  const isSheet = mode === 'sheet';
  const modalMaxWidth = Math.min(width - 32, isTablet ? 440 : 360);
  const bodyTextColor = theme.isDark ? theme.textPrimary : colors.text.primary;
  const activeSortLabel =
    SORT_OPTIONS.find((opt) => opt.value === sort)?.label ?? 'Mới nhất';

  useEffect(() => {
    if (!disabled) {
      void commentsQuery.refetch();
    }
    // Refetch comments when auth state changes so isOwner/hasReported/isLiked stay accurate
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated, disabled]);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(null), 2400);
    return () => clearTimeout(timer);
  }, [notice]);

  const rawComments = useMemo(
    () => (commentsQuery.data?.pages ?? []).flatMap((page) => page.comments),
    [commentsQuery.data?.pages]
  );

  const sortedComments = useMemo(() => {
    const list = [...rawComments];
    if (sort === 'oldest') {
      list.sort((a, b) => {
        const diff =
          new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        return diff !== 0 ? diff : a.id.localeCompare(b.id);
      });
    } else if (sort === 'top') {
      list.sort((a, b) => {
        const likeDiff =
          (b.likesCount ?? b.likes_count ?? 0) -
          (a.likesCount ?? a.likes_count ?? 0);
        if (likeDiff !== 0) return likeDiff;
        const timeDiff =
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        return timeDiff !== 0 ? timeDiff : b.id.localeCompare(a.id);
      });
    } else {
      list.sort((a, b) => {
        const diff =
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        return diff !== 0 ? diff : b.id.localeCompare(a.id);
      });
    }
    return list;
  }, [rawComments, sort]);

  const knownAuthorNames = useMemo(
    () => collectKnownAuthorNames(sortedComments),
    [sortedComments]
  );

  const fetchedTotal = commentsQuery.data?.pages[0]?.meta.total;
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

  const buildPayloadContent = (raw: string, target: ReplyTarget | null) => {
    const trimmed = raw.trim();
    if (!trimmed) return '';
    if (target && target.mentionEnabled) {
      const prefix = `@${target.authorName}`;
      if (trimmed.startsWith(prefix)) return trimmed;
      return `${prefix} ${trimmed}`;
    }
    return trimmed;
  };

  const trimmedDraft = draft.trim();
  const effectiveSheetContent = buildPayloadContent(
    draft,
    isSheet ? replyTarget : null
  );
  const draftOverLimit =
    (isSheet ? effectiveSheetContent : trimmedDraft).length >
    COMMENT_MAX_LENGTH;
  const canSubmitDraft =
    trimmedDraft.length > 0 && !draftOverLimit && !createMutation.isPending;

  const trimmedReplyDraft = replyDraft.trim();
  const effectiveInlineReplyContent = buildPayloadContent(
    replyDraft,
    !isSheet ? replyTarget : null
  );
  const replyDraftOverLimit =
    effectiveInlineReplyContent.length > COMMENT_MAX_LENGTH;
  const canSubmitInlineReply =
    Boolean(replyTarget) &&
    trimmedReplyDraft.length > 0 &&
    !replyDraftOverLimit &&
    !createMutation.isPending;

  const trimmedEdit = editText.trim();
  const editOverLimit = trimmedEdit.length > COMMENT_MAX_LENGTH;
  const editingComment = findCommentInTree(sortedComments, editingId);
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

  const handleGuestLogin = (
    reason = 'Đăng nhập để viết bình luận, trả lời thảo luận và trao đổi kinh nghiệm cùng cộng đồng làng nghề.',
    title = 'Đăng nhập để bình luận'
  ) => {
    onBeforeAuthPrompt?.();
    requireAuth(reason, () => void commentsQuery.refetch(), title);
  };

  const handleStartReply = (comment: PostComment) => {
    setMenuTarget(null);
    if (!isAuthenticated) {
      handleGuestLogin();
      return;
    }
    const rootParentId = comment.parentId ?? comment.id;
    setReplyTarget({
      parentId: rootParentId,
      targetCommentId: comment.id,
      authorName: comment.author.fullName,
      mentionEnabled: true,
    });
    setExpandedThreads((prev) => ({ ...prev, [rootParentId]: true }));
    if (isSheet) {
      setTimeout(() => {
        composerInputRef.current?.focus();
      }, 60);
    } else {
      setReplyDraft('');
      setInlineReplyHeight(30);
      setTimeout(() => {
        inlineReplyInputRef.current?.focus();
      }, 80);
    }
  };

  const handleCopyComment = async (comment: PostComment) => {
    setMenuTarget(null);
    try {
      await Clipboard.setStringAsync(comment.content);
      showNotice('Đã sao chép bình luận.');
    } catch {
      showNotice('Không thể sao chép bình luận.', true);
    }
  };

  const handleRemoveMentionTag = () => {
    setReplyTarget((prev) =>
      prev ? { ...prev, mentionEnabled: false } : null
    );
  };

  const handleToggleLikeComment = async (comment: PostComment) => {
    if (!isAuthenticated) {
      handleGuestLogin(
        'Đăng nhập để thích bình luận và tương tác cùng cộng đồng làng nghề.',
        'Đăng nhập để thích bình luận'
      );
      return;
    }
    try {
      await likeMutation.mutateAsync(comment.id);
    } catch (error) {
      showNotice(
        error instanceof Error
          ? error.message
          : 'Không thể cập nhật lượt thích bình luận.',
        true
      );
    }
  };

  const handleSubmitComment = async () => {
    if (!canSubmitDraft) return;
    const targetParentId = isSheet ? replyTarget?.parentId : undefined;
    const contentToSend = isSheet ? effectiveSheetContent : trimmedDraft;
    try {
      const result = await createMutation.mutateAsync({
        content: contentToSend,
        parentId: targetParentId,
      });
      setDraft('');
      setComposerHeight(34);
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
        content: effectiveInlineReplyContent,
        parentId: targetParentId,
      });
      setReplyDraft('');
      setInlineReplyHeight(30);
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
    setMenuTarget(null);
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
    setMenuTarget(null);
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

  const renderCommentText = (content: string, isReply: boolean) => {
    const { mention, rest } = splitLeadingMention(content, knownAuthorNames);
    if (!mention) {
      return (
        <Text
          style={[
            styles.commentBody,
            { color: bodyTextColor },
            isReply && styles.commentBodyReply,
          ]}
        >
          {content}
        </Text>
      );
    }

    return (
      <Text
        style={[
          styles.commentBody,
          { color: bodyTextColor },
          isReply && styles.commentBodyReply,
        ]}
      >
        <Text style={styles.mentionTagText}>{mention}</Text>
        {rest ? ` ${rest}` : ''}
      </Text>
    );
  };

  const renderCommentRow = (comment: PostComment, isReply = false) => {
    const isEditingThis = editingId === comment.id;
    const isPostAuthor = Boolean(
      postAuthorId && comment.author.id === postAuthorId
    );
    const isAdminAuthor = comment.author.role === 'ADMIN';
    const isArtisanVerified = Boolean(comment.author.isVerifiedArtisan);
    const isReplyingToThis = replyTarget?.targetCommentId === comment.id;
    const likesCount = comment.likesCount ?? comment.likes_count ?? 0;
    const isLiked = Boolean(comment.isLiked ?? comment.is_liked);
    const avatarSize = isReply ? 28 : 36;

    return (
      <Pressable
        key={comment.id}
        delayLongPress={260}
        onLongPress={() => setMenuTarget(comment)}
        style={({ pressed }) => [
          styles.fbRow,
          isReply && styles.fbReplyRow,
          isReplyingToThis && {
            backgroundColor: theme.isDark
              ? 'rgba(23, 99, 75, 0.22)'
              : 'rgba(23, 99, 75, 0.06)',
            borderRadius: 14,
            paddingHorizontal: 6,
            paddingVertical: 6,
            marginHorizontal: -6,
          },
          pressed &&
            !isEditingThis && {
              backgroundColor: theme.isDark
                ? 'rgba(255, 255, 255, 0.05)'
                : 'rgba(24, 63, 50, 0.04)',
              borderRadius: 12,
            },
        ]}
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
              isArtisanVerified && styles.artisanAvatarRing,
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
              isArtisanVerified && styles.artisanAvatarRing,
            ]}
          >
            <Text
              style={[
                styles.avatarInitial,
                {
                  color: theme.textPrimary,
                  fontSize: isReply ? 11.5 : 13.5,
                },
              ]}
            >
              {comment.author.fullName.slice(0, 1).toUpperCase()}
            </Text>
          </View>
        )}

        <View style={styles.fbContentCol}>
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
            <>
              {/* Line 1: Name + Tick + Role Badge + Timestamp (Facebook mobile flat style) */}
              <View style={styles.fbHeaderLine}>
                <Text
                  style={[
                    styles.authorName,
                    { color: theme.textPrimary },
                    isReply && styles.authorNameReply,
                  ]}
                >
                  {comment.author.fullName}
                </Text>
                {isArtisanVerified ? (
                  <View
                    style={styles.verifiedTickWrap}
                    accessibilityLabel="Nghệ nhân xác thực"
                  >
                    <Ionicons
                      name="checkmark-circle"
                      size={13.5}
                      color={colors.brand.jadeGreen}
                    />
                  </View>
                ) : null}
                {isAdminAuthor ? (
                  <View style={styles.adminBadge}>
                    <Text style={styles.adminBadgeText}>Admin</Text>
                  </View>
                ) : null}
                {isPostAuthor ? (
                  <View style={styles.postAuthorBadge}>
                    <Text style={styles.postAuthorBadgeText}>Tác giả</Text>
                  </View>
                ) : null}
                <Text
                  style={[styles.compactTime, { color: theme.textSecondary }]}
                >
                  · {formatCompactTime(comment.createdAt)}
                  {comment.isEdited ? ' · Đã sửa' : ''}
                </Text>
              </View>

              {/* Line 2: Clean readable comment body */}
              {renderCommentText(comment.content, isReply)}

              {/* Line 3: Mobile action bar (Trả lời + ❤️ count left | Heart + ⋯ right) */}
              <View style={styles.fbActionBar}>
                <View style={styles.fbActionLeft}>
                  {isAuthenticated ? (
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`Trả lời bình luận của ${comment.author.fullName}`}
                      onPress={() => handleStartReply(comment)}
                      hitSlop={8}
                      style={styles.fbActionBtn}
                    >
                      <Text
                        style={[
                          styles.replyActionText,
                          { color: theme.textSecondary },
                        ]}
                      >
                        Trả lời
                      </Text>
                    </Pressable>
                  ) : null}

                  {likesCount > 0 ? (
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`Xem ${likesCount} người đã thích`}
                      onPress={() => setLikesTargetCommentId(comment.id)}
                      hitSlop={8}
                      style={styles.inlineLikeCountPill}
                    >
                      <Ionicons
                        name="heart"
                        size={13}
                        color={colors.semantic.error}
                      />
                      <Text
                        style={[
                          styles.inlineLikeCountText,
                          { color: theme.textSecondary },
                        ]}
                      >
                        {likesCount}
                      </Text>
                    </Pressable>
                  ) : null}
                </View>

                <View style={styles.fbActionRight}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={
                      isLiked ? 'Bỏ thích bình luận' : 'Thích bình luận'
                    }
                    onPress={() => void handleToggleLikeComment(comment)}
                    hitSlop={10}
                    style={styles.iconActionTap}
                  >
                    <Ionicons
                      name={isLiked ? 'heart' : 'heart-outline'}
                      size={17}
                      color={
                        isLiked ? colors.semantic.error : theme.textSecondary
                      }
                    />
                  </Pressable>

                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Tùy chọn bình luận"
                    onPress={() => setMenuTarget(comment)}
                    hitSlop={10}
                    style={styles.iconActionTap}
                  >
                    <Ionicons
                      name="ellipsis-horizontal"
                      size={16}
                      color={theme.textSecondary}
                    />
                  </Pressable>
                </View>
              </View>
            </>
          )}
        </View>
      </Pressable>
    );
  };

  const renderRemovableMentionChip = () => {
    if (!replyTarget || !replyTarget.mentionEnabled) return null;
    return (
      <View style={styles.mentionChipRow}>
        <View style={styles.mentionChip}>
          <Text style={styles.mentionChipText}>@{replyTarget.authorName}</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Xóa tag tên người được trả lời"
            onPress={handleRemoveMentionTag}
            hitSlop={6}
          >
            <Ionicons
              name="close-circle"
              size={15}
              color={colors.brand.jadeGreen}
            />
          </Pressable>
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
            onPress={() => handleGuestLogin()}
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
            {replyTarget.mentionEnabled ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Xóa tag tên người được trả lời"
                onPress={handleRemoveMentionTag}
                style={styles.bannerMentionChip}
              >
                <Text style={styles.bannerMentionText}>
                  @{replyTarget.authorName}
                </Text>
                <Ionicons
                  name="close"
                  size={12}
                  color={colors.brand.jadeGreen}
                />
              </Pressable>
            ) : null}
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
                  : 'Viết bình luận...'
              }
              placeholderTextColor={theme.textSecondary}
              value={draft}
              onChangeText={(text) => {
                setDraft(text);
                if (text.trim().length === 0) {
                  setComposerHeight(34);
                }
              }}
              onContentSizeChange={(e) => {
                const nextHeight = e.nativeEvent.contentSize.height;
                if (nextHeight > 0) {
                  setComposerHeight(Math.min(168, Math.max(34, nextHeight)));
                }
              }}
              onFocus={() => setIsComposerFocused(true)}
              onBlur={() => setIsComposerFocused(false)}
              editable={!createMutation.isPending}
              style={[
                styles.fbInput,
                {
                  color: bodyTextColor,
                  height: composerHeight,
                },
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
                <Ionicons name="send" size={13} color={colors.surface.white} />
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
                Nhấn giữ bình luận để sao chép hoặc tùy chọn khác
              </Text>
            )}
            <Text
              style={[
                styles.charCount,
                { color: theme.textSecondary },
                draftOverLimit && styles.charCountError,
              ]}
            >
              {(isSheet ? effectiveSheetContent : trimmedDraft).length}/
              {COMMENT_MAX_LENGTH}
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
            Đang trả lời{' '}
            <Text style={{ fontWeight: '700' }}>{replyTarget.authorName}</Text>
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Hủy trả lời"
            onPress={() => {
              setReplyTarget(null);
              setReplyDraft('');
              setInlineReplyHeight(30);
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

        {renderRemovableMentionChip()}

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
              placeholder={
                replyTarget.mentionEnabled
                  ? 'Viết phản hồi...'
                  : `Trả lời ${replyTarget.authorName}...`
              }
              placeholderTextColor={theme.textSecondary}
              value={replyDraft}
              onChangeText={(text) => {
                setReplyDraft(text);
                if (text.trim().length === 0) {
                  setInlineReplyHeight(30);
                }
              }}
              onContentSizeChange={(e) => {
                const nextHeight = e.nativeEvent.contentSize.height;
                if (nextHeight > 0) {
                  setInlineReplyHeight(Math.min(144, Math.max(30, nextHeight)));
                }
              }}
              onFocus={() => setIsInlineReplyFocused(true)}
              onBlur={() => setIsInlineReplyFocused(false)}
              editable={!createMutation.isPending}
              style={[
                styles.inlineReplyInput,
                {
                  color: bodyTextColor,
                  height: inlineReplyHeight,
                },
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
                <Ionicons name="send" size={12} color={colors.surface.white} />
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
              {effectiveInlineReplyContent.length}/{COMMENT_MAX_LENGTH}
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
              <View style={styles.skeletonContent}>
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

    if (sortedComments.length === 0) {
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
        {sortedComments.map((comment) => {
          const replies = comment.replies ?? [];
          const hasReplies = replies.length > 0;
          const isInlineReplyingHere =
            !isSheet && replyTarget?.parentId === comment.id;
          const isExpanded =
            isInlineReplyingHere || Boolean(expandedThreads[comment.id]);

          return (
            <View key={comment.id} style={styles.threadGroup}>
              {renderCommentRow(comment, false)}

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
                        name="chevron-down"
                        size={14}
                        color={theme.textSecondary}
                      />
                      <Text
                        style={[
                          styles.repliesToggleText,
                          { color: theme.textSecondary },
                        ]}
                      >
                        Xem {replies.length} phản hồi
                      </Text>
                    </Pressable>
                  ) : (
                    <>
                      <View
                        style={[
                          styles.repliesConnector,
                          {
                            borderLeftColor: theme.isDark
                              ? 'rgba(255, 255, 255, 0.14)'
                              : 'rgba(24, 63, 50, 0.12)',
                          },
                        ]}
                      >
                        {replies.map((reply) => renderCommentRow(reply, true))}
                        {renderInlineReplyComposer(comment.id)}
                      </View>
                      {hasReplies && !isInlineReplyingHere ? (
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
                          <Ionicons
                            name="chevron-up"
                            size={14}
                            color={theme.textSecondary}
                          />
                          <Text
                            style={[
                              styles.repliesHideText,
                              { color: theme.textSecondary },
                            ]}
                          >
                            Ẩn phản hồi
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

  // Compact Facebook-mobile style sort dropdown trigger ("Mới nhất ⌄")
  const renderHeaderRow = () => (
    <View style={styles.headerRow}>
      {!disabled ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Sắp xếp bình luận: ${activeSortLabel}`}
          onPress={() => setSortSheetOpen(true)}
          style={styles.sortDropdownTrigger}
          hitSlop={8}
        >
          <Text
            style={[styles.sortDropdownText, { color: theme.textPrimary }]}
          >
            {activeSortLabel}
          </Text>
          <Ionicons
            name="chevron-down"
            size={15}
            color={theme.textSecondary}
          />
        </Pressable>
      ) : (
        <Text style={[styles.sortDropdownText, { color: theme.textPrimary }]}>
          Bình luận
        </Text>
      )}

      <Text style={[styles.headerCountLabel, { color: theme.textSecondary }]}>
        {totalCount} bình luận
      </Text>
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
          {renderCommentsListContent()}
          {renderComposer()}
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
              color={notice.isError ? colors.surface.white : colors.brand.gold}
            />
            <Text style={styles.floatingNoticeText}>{notice.text}</Text>
          </View>
        </View>
      ) : null}

      {/* Sort Filter Bottom Sheet Modal */}
      <Modal
        transparent
        visible={sortSheetOpen}
        animationType="fade"
        onRequestClose={() => setSortSheetOpen(false)}
      >
        <Pressable
          style={styles.menuBackdrop}
          onPress={() => setSortSheetOpen(false)}
        >
          <Pressable
            onPress={(e) => e.stopPropagation()}
            style={[
              styles.sortModalCard,
              SOFT_SHADOW,
              {
                maxWidth: modalMaxWidth,
                backgroundColor: theme.surfaceCard,
                borderColor: theme.border,
              },
            ]}
          >
            <Text style={[styles.menuTitle, { color: theme.textPrimary }]}>
              Sắp xếp bình luận
            </Text>
            {SORT_OPTIONS.map((option) => {
              const selected = sort === option.value;
              return (
                <Pressable
                  key={option.value}
                  accessibilityRole="radio"
                  accessibilityState={{ selected }}
                  onPress={() => {
                    setSort(option.value);
                    setSortSheetOpen(false);
                  }}
                  style={[
                    styles.sortOptionRow,
                    selected && {
                      backgroundColor: theme.isDark
                        ? 'rgba(23, 99, 75, 0.25)'
                        : colors.surface.jadeTint,
                    },
                  ]}
                >
                  <View style={{ flex: 1, gap: 2 }}>
                    <Text
                      style={[
                        styles.sortOptionLabel,
                        { color: theme.textPrimary },
                        selected && { color: colors.brand.jadeGreen },
                      ]}
                    >
                      {option.label}
                    </Text>
                    <Text
                      style={[
                        styles.sortOptionDesc,
                        { color: theme.textSecondary },
                      ]}
                    >
                      {option.desc}
                    </Text>
                  </View>
                  {selected ? (
                    <Ionicons
                      name="checkmark-circle"
                      size={20}
                      color={colors.brand.jadeGreen}
                    />
                  ) : null}
                </Pressable>
              );
            })}
          </Pressable>
        </Pressable>
      </Modal>

      {/* Comment Likes List Modal */}
      <Modal
        transparent
        visible={likesTargetCommentId !== null}
        animationType="fade"
        onRequestClose={() => setLikesTargetCommentId(null)}
      >
        <Pressable
          style={styles.menuBackdrop}
          onPress={() => setLikesTargetCommentId(null)}
        >
          <Pressable
            onPress={(e) => e.stopPropagation()}
            style={[
              styles.likesModalCard,
              SOFT_SHADOW,
              {
                maxWidth: modalMaxWidth,
                backgroundColor: theme.surfaceCard,
                borderColor: theme.border,
              },
            ]}
          >
            <View
              style={[
                styles.likesModalHeader,
                { borderBottomColor: theme.border },
              ]}
            >
              <View style={styles.likesModalTitleRow}>
                <Ionicons
                  name="heart"
                  size={17}
                  color={colors.semantic.error}
                />
                <Text
                  style={[styles.likesModalTitle, { color: theme.textPrimary }]}
                >
                  Lượt thích bình luận
                </Text>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Đóng danh sách lượt thích"
                onPress={() => setLikesTargetCommentId(null)}
                hitSlop={8}
              >
                <Ionicons name="close" size={20} color={theme.textSecondary} />
              </Pressable>
            </View>

            {likesListQuery.isLoading ? (
              <View style={styles.likesModalState}>
                <ActivityIndicator color={theme.accent} />
                <Text
                  style={[
                    styles.likesModalStateText,
                    { color: theme.textSecondary },
                  ]}
                >
                  Đang tải danh sách...
                </Text>
              </View>
            ) : likesListQuery.isError ? (
              <View style={styles.likesModalState}>
                <Text
                  style={[
                    styles.likesModalStateText,
                    { color: colors.semantic.error },
                  ]}
                >
                  Không thể tải danh sách người đã thích.
                </Text>
              </View>
            ) : (likesListQuery.data?.users ?? []).length === 0 ? (
              <View style={styles.likesModalState}>
                <Text
                  style={[
                    styles.likesModalStateText,
                    { color: theme.textSecondary },
                  ]}
                >
                  Chưa có ai thích bình luận này.
                </Text>
              </View>
            ) : (
              <ScrollView
                style={styles.likesScroll}
                showsVerticalScrollIndicator={false}
              >
                {(likesListQuery.data?.users ?? []).map((liker) => (
                  <View key={liker.id} style={styles.likerRow}>
                    <View style={styles.likerAvatarWrap}>
                      {liker.avatarUrl ? (
                        <Image
                          source={{ uri: liker.avatarUrl }}
                          style={styles.likerAvatar}
                        />
                      ) : (
                        <View
                          style={[
                            styles.likerAvatar,
                            styles.avatarFallback,
                            { backgroundColor: theme.surfaceMuted },
                          ]}
                        >
                          <Text
                            style={[
                              styles.avatarInitial,
                              { color: theme.textPrimary, fontSize: 13 },
                            ]}
                          >
                            {liker.fullName.slice(0, 1).toUpperCase()}
                          </Text>
                        </View>
                      )}
                      <View style={styles.likerHeartDot}>
                        <Ionicons
                          name="heart"
                          size={9}
                          color={colors.surface.white}
                        />
                      </View>
                    </View>
                    <View style={styles.likerNameRow}>
                      <Text
                        style={[
                          styles.likerName,
                          { color: theme.textPrimary },
                        ]}
                        numberOfLines={1}
                      >
                        {liker.fullName}
                      </Text>
                      {liker.isVerifiedArtisan ? (
                        <View style={styles.verifiedTickWrap}>
                          <Ionicons
                            name="checkmark-circle"
                            size={14}
                            color={colors.brand.jadeGreen}
                          />
                        </View>
                      ) : null}
                      {liker.role === 'ADMIN' ? (
                        <View style={styles.adminBadge}>
                          <Text style={styles.adminBadgeText}>Admin</Text>
                        </View>
                      ) : null}
                    </View>
                  </View>
                ))}
              </ScrollView>
            )}
          </Pressable>
        </Pressable>
      </Modal>

      {/* Facebook Mobile Long-Press / 3-Dot Context Menu (with floating comment preview) */}
      <Modal
        transparent
        visible={menuTarget !== null}
        animationType="fade"
        onRequestClose={() => setMenuTarget(null)}
      >
        <Pressable
          style={styles.contextBackdrop}
          onPress={() => setMenuTarget(null)}
        >
          {menuTarget ? (
            <View
              style={[styles.contextWrapper, { maxWidth: modalMaxWidth }]}
            >
              {/* Floating selected comment preview */}
              <Pressable
                onPress={(e) => e.stopPropagation()}
                style={[
                  styles.contextPreviewCard,
                  SOFT_SHADOW,
                  {
                    backgroundColor: theme.surfaceCard,
                    borderColor: theme.border,
                  },
                ]}
              >
                <View style={styles.fbHeaderLine}>
                  <Text
                    style={[styles.authorName, { color: theme.textPrimary }]}
                  >
                    {menuTarget.author.fullName}
                  </Text>
                  {menuTarget.author.isVerifiedArtisan ? (
                    <View style={styles.verifiedTickWrap}>
                      <Ionicons
                        name="checkmark-circle"
                        size={13.5}
                        color={colors.brand.jadeGreen}
                      />
                    </View>
                  ) : null}
                  <Text
                    style={[styles.compactTime, { color: theme.textSecondary }]}
                  >
                    · {formatCompactTime(menuTarget.createdAt)}
                  </Text>
                </View>
                <Text
                  style={[styles.commentBody, { color: bodyTextColor }]}
                  numberOfLines={4}
                >
                  {menuTarget.content}
                </Text>
              </Pressable>

              {/* Facebook-style action sheet list */}
              <Pressable
                onPress={(e) => e.stopPropagation()}
                style={[
                  styles.contextMenuCard,
                  SOFT_SHADOW,
                  {
                    backgroundColor: theme.surfaceCard,
                    borderColor: theme.border,
                  },
                ]}
              >
                {isAuthenticated ? (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Trả lời bình luận"
                    onPress={() => handleStartReply(menuTarget)}
                    style={styles.menuItem}
                  >
                    <Ionicons
                      name="arrow-undo-outline"
                      size={19}
                      color={theme.textPrimary}
                    />
                    <Text
                      style={[
                        styles.menuItemText,
                        { color: theme.textPrimary },
                      ]}
                    >
                      Trả lời
                    </Text>
                  </Pressable>
                ) : null}

                {menuTarget.isOwner ? (
                  <>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel="Chỉnh sửa bình luận"
                      onPress={() => handleStartEdit(menuTarget)}
                      style={styles.menuItem}
                    >
                      <Ionicons
                        name="create-outline"
                        size={19}
                        color={colors.brand.jadeGreen}
                      />
                      <Text
                        style={[
                          styles.menuItemText,
                          { color: theme.textPrimary },
                        ]}
                      >
                        Chỉnh sửa
                      </Text>
                    </Pressable>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel="Xóa bình luận"
                      onPress={() => {
                        const target = menuTarget;
                        setMenuTarget(null);
                        setDeleteTarget(target);
                      }}
                      style={styles.menuItem}
                    >
                      <Ionicons
                        name="trash-outline"
                        size={19}
                        color={colors.semantic.error}
                      />
                      <Text
                        style={[
                          styles.menuItemText,
                          { color: colors.semantic.error },
                        ]}
                      >
                        Xóa
                      </Text>
                    </Pressable>
                  </>
                ) : activeRole === 'admin' && isAuthenticated ? (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Xóa bình luận vi phạm"
                    onPress={() => {
                      const target = menuTarget;
                      setMenuTarget(null);
                      setDeleteTarget(target);
                    }}
                    style={styles.menuItem}
                  >
                    <Ionicons
                      name="trash-outline"
                      size={19}
                      color={colors.semantic.error}
                    />
                    <Text
                      style={[
                        styles.menuItemText,
                        { color: colors.semantic.error },
                      ]}
                    >
                      Xóa bình luận vi phạm
                    </Text>
                  </Pressable>
                ) : null}

                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Sao chép bình luận"
                  onPress={() => void handleCopyComment(menuTarget)}
                  style={styles.menuItem}
                >
                  <Ionicons
                    name="copy-outline"
                    size={19}
                    color={theme.textPrimary}
                  />
                  <Text
                    style={[styles.menuItemText, { color: theme.textPrimary }]}
                  >
                    Sao chép
                  </Text>
                </Pressable>

                {isAuthenticated &&
                !menuTarget.isOwner &&
                activeRole !== 'admin' ? (
                  menuTarget.hasReported ? (
                    <View style={styles.menuItem}>
                      <Ionicons
                        name="checkmark-circle-outline"
                        size={19}
                        color={theme.textSecondary}
                      />
                      <Text
                        style={[
                          styles.menuItemText,
                          { color: theme.textSecondary },
                        ]}
                      >
                        Đã báo cáo
                      </Text>
                    </View>
                  ) : (
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel="Báo cáo vi phạm bình luận"
                      onPress={() => handleOpenReport(menuTarget)}
                      style={styles.menuItem}
                    >
                      <Ionicons
                        name="flag-outline"
                        size={19}
                        color={colors.semantic.error}
                      />
                      <Text
                        style={[
                          styles.menuItemText,
                          { color: colors.semantic.error },
                        ]}
                      >
                        Báo cáo vi phạm
                      </Text>
                    </Pressable>
                  )
                ) : null}
              </Pressable>
            </View>
          ) : null}
        </Pressable>
      </Modal>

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
    paddingBottom: 6,
  },
  sheetScroll: {
    flex: 1,
  },
  sheetScrollContent: {
    paddingHorizontal: 16,
    paddingTop: 4,
    paddingBottom: 20,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  sortDropdownTrigger: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 4,
  },
  sortDropdownText: {
    fontSize: 15,
    fontWeight: '700',
  },
  headerCountLabel: {
    fontSize: 13,
    fontWeight: '500',
  },
  fbComposerWrap: {
    gap: 8,
  },
  sheetComposerDock: {
    borderTopWidth: 1,
    paddingHorizontal: 14,
    paddingTop: 8,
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
    fontSize: 12,
    color: colors.brand.deepGreen,
  },
  bannerMentionChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: colors.surface.white,
    borderRadius: radii.pill,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderWidth: 1,
    borderColor: 'rgba(23, 99, 75, 0.25)',
  },
  bannerMentionText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.brand.jadeGreen,
  },
  mentionChipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingLeft: 35,
  },
  mentionChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.surface.jadeTint,
    borderRadius: radii.pill,
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderWidth: 1,
    borderColor: 'rgba(23, 99, 75, 0.25)',
  },
  mentionChipText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.brand.jadeGreen,
  },
  fbComposerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  composerAvatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    marginTop: 5,
  },
  composerInitials: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  fbInputPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-end',
    borderWidth: 1.25,
    borderRadius: 20,
    paddingLeft: 13,
    paddingRight: 6,
    paddingVertical: 5,
    gap: 6,
    minHeight: 44,
  },
  fbInputPillFocused:
    Platform.OS === 'web'
      ? ({
          boxShadow: '0 0 0 3px rgba(23, 99, 75, 0.14)',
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
          boxShadow: '0 0 0 3px rgba(192, 57, 43, 0.16)',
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
    maxHeight: 168,
    fontSize: 14.5,
    lineHeight: 20,
    paddingVertical: 6,
    paddingRight: 4,
    textAlignVertical: 'top',
  },
  fbSendCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.brand.jadeGreen,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 3,
  },
  fbSendCircleDisabled: {
    backgroundColor: 'rgba(23, 99, 75, 0.32)',
  },
  composerSubMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingLeft: 42,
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
  skeletonList: { gap: 16 },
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
  skeletonContent: {
    flex: 1,
    gap: 7,
    paddingTop: 2,
  },
  skeletonLineShort: {
    width: '40%',
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.surface.parchment,
  },
  skeletonLineFull: {
    width: '88%',
    height: 14,
    borderRadius: 6,
    backgroundColor: colors.surface.parchment,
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
  list: { gap: 16 },
  threadGroup: { gap: 8 },
  fbRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  fbReplyRow: {
    gap: 8,
  },
  avatar: {
    backgroundColor: colors.surface.parchment,
    marginTop: 2,
  },
  artisanAvatarRing: {
    borderWidth: 1.5,
    borderColor: colors.brand.gold,
  },
  avatarFallback: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitial: {
    fontWeight: '700',
  },
  fbContentCol: {
    flex: 1,
    gap: 3,
  },
  fbHeaderLine: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    columnGap: 5,
    rowGap: 2,
  },
  authorName: {
    fontSize: 13.5,
    lineHeight: 18,
    fontWeight: '700',
  },
  authorNameReply: {
    fontSize: 13,
    lineHeight: 17,
  },
  verifiedTickWrap: {
    height: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 1,
  },
  adminBadge: {
    backgroundColor: colors.brand.deepGreen,
    borderRadius: radii.pill,
    paddingHorizontal: 6,
    paddingVertical: 1,
  },
  adminBadgeText: {
    color: colors.surface.white,
    fontSize: 10,
    fontWeight: '700',
  },
  postAuthorBadge: {
    backgroundColor: colors.surface.jadeTint,
    borderRadius: radii.pill,
    paddingHorizontal: 6,
    paddingVertical: 1,
  },
  postAuthorBadgeText: {
    color: colors.brand.jadeGreen,
    fontSize: 10,
    fontWeight: '700',
  },
  compactTime: {
    fontSize: 12,
    lineHeight: 18,
    fontWeight: '400',
  },
  commentBody: {
    fontSize: 15,
    lineHeight: 21,
  },
  commentBodyReply: {
    fontSize: 14.5,
    lineHeight: 20,
  },
  mentionTagText: {
    color: colors.brand.jadeGreen,
    fontWeight: '700',
  },
  fbActionBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 2,
    minHeight: 26,
  },
  fbActionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  fbActionRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  fbActionBtn: {
    paddingVertical: 2,
  },
  replyActionText: {
    fontSize: 12.5,
    fontWeight: '600',
  },
  inlineLikeCountPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 2,
  },
  inlineLikeCountText: {
    fontSize: 12.5,
    fontWeight: '600',
  },
  iconActionTap: {
    paddingVertical: 2,
    paddingHorizontal: 2,
  },
  repliesWrap: {
    marginLeft: 24,
    gap: 6,
  },
  repliesConnector: {
    borderLeftWidth: 1.5,
    paddingLeft: 12,
    gap: 12,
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
    alignItems: 'flex-start',
    gap: 7,
  },
  inlineReplyAvatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    marginTop: 5,
  },
  inlineReplyInitials: {
    fontSize: 11,
    fontWeight: '700',
  },
  inlineReplyPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-end',
    borderWidth: 1.25,
    borderRadius: 18,
    paddingLeft: 11,
    paddingRight: 5,
    paddingVertical: 4,
    gap: 5,
    minHeight: 38,
  },
  inlineReplyInput: {
    flex: 1,
    minHeight: 30,
    maxHeight: 144,
    fontSize: 13.5,
    lineHeight: 19,
    paddingVertical: 5,
    paddingRight: 4,
    textAlignVertical: 'top',
  },
  inlineSendCircle: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: colors.brand.jadeGreen,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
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
    paddingLeft: 18,
    paddingVertical: 3,
  },
  repliesToggleText: {
    fontSize: 13,
    fontWeight: '600',
  },
  repliesHideText: {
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
  menuBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(24, 63, 50, 0.48)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  sortModalCard: {
    width: '100%',
    maxWidth: 340,
    borderRadius: 20,
    borderWidth: 1,
    paddingVertical: 12,
    overflow: 'hidden',
  },
  sortOptionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 18,
    paddingVertical: 12,
  },
  sortOptionLabel: {
    fontSize: 14.5,
    fontWeight: '700',
  },
  sortOptionDesc: {
    fontSize: 12,
    lineHeight: 17,
  },
  contextBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(24, 63, 50, 0.56)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  contextWrapper: {
    width: '100%',
    gap: 10,
  },
  contextPreviewCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    gap: 5,
  },
  contextMenuCard: {
    alignSelf: 'flex-end',
    width: '72%',
    minWidth: 210,
    borderRadius: 18,
    borderWidth: 1,
    paddingVertical: 6,
    overflow: 'hidden',
  },
  menuTitle: {
    fontSize: 15,
    fontWeight: '700',
    paddingHorizontal: 18,
    paddingBottom: 8,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  menuItemText: {
    fontSize: 14.5,
    fontWeight: '600',
  },
  likesModalCard: {
    width: '100%',
    maxWidth: 340,
    maxHeight: 380,
    borderRadius: 20,
    borderWidth: 1,
    overflow: 'hidden',
  },
  likesModalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 13,
    borderBottomWidth: 1,
  },
  likesModalTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  likesModalTitle: {
    fontSize: 15.5,
    fontWeight: '700',
  },
  likesModalState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 28,
    paddingHorizontal: 16,
    gap: 8,
  },
  likesModalStateText: {
    fontSize: 13.5,
    textAlign: 'center',
  },
  likesScroll: {
    paddingVertical: 6,
  },
  likerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 9,
  },
  likerAvatarWrap: {
    position: 'relative',
  },
  likerAvatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
  },
  likerHeartDot: {
    position: 'absolute',
    right: -2,
    bottom: -2,
    width: 17,
    height: 17,
    borderRadius: 8.5,
    backgroundColor: colors.semantic.error,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: colors.surface.white,
  },
  likerNameRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  likerName: {
    fontSize: 14,
    lineHeight: 18,
    fontWeight: '700',
    flexShrink: 1,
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
