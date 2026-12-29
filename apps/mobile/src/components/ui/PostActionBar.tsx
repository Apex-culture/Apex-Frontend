import React, { useEffect, useRef, useState } from 'react';
import {
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { colors } from '@apex/shared';
import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import * as ExpoLinking from 'expo-linking';
import {
  useMyReportsQuery,
  useReportPostMutation,
  useToggleBookmarkMutation,
  useTogglePostLikeMutation,
} from '@/hooks/queries/useApiQueries';
import type { ContentReportReason } from '@/services/api/report.service';
import { isAppApiError } from '@/services/http/apiError';
import { useMobileStore } from '@/services/MobileStoreContext';
import { ApexIcon } from './ApexIcon';
import { PrimaryButton } from './Buttons';
import { ReportViolationModal } from './ReportViolationModal';

interface PostActionBarProps {
  postId: string;
  authorId?: string;
  likesCount: number;
  isLiked: boolean;
  isBookmarked: boolean;
  onLikeChanged?: (next: { isLiked: boolean; likesCount: number }) => void;
  onBookmarkChanged?: (isBookmarked: boolean) => void;
}

interface LikeOverride {
  baseCount: number;
  baseLiked: boolean;
  count: number;
  liked: boolean;
}

interface BookmarkOverride {
  baseBookmarked: boolean;
  bookmarked: boolean;
}

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function formatLikeCount(count: number) {
  if (count < 1000) return String(count);
  const formatted = (count / 1000).toFixed(count >= 100_000 ? 0 : 1);
  return `${formatted.endsWith('.0') ? formatted.slice(0, -2) : formatted}K`;
}

export function PostActionBar({
  postId,
  authorId,
  likesCount,
  isLiked,
  isBookmarked,
  onLikeChanged,
  onBookmarkChanged,
}: PostActionBarProps) {
  const { isAuthenticated, user, requireAuth } = useMobileStore();
  const likeMutation = useTogglePostLikeMutation();
  const bookmarkMutation = useToggleBookmarkMutation();
  const reportMutation = useReportPostMutation();
  const isPostUuid = UUID_REGEX.test(postId);
  const myReportsQuery = useMyReportsQuery(isAuthenticated && isPostUuid);
  const busy = useRef(false);
  const [isBusy, setIsBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [fallbackUrl, setFallbackUrl] = useState<string | null>(null);
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [reportError, setReportError] = useState('');
  const [localReported, setLocalReported] = useState(false);
  const [likeOverride, setLikeOverride] = useState<LikeOverride | null>(null);
  const [bookmarkOverride, setBookmarkOverride] = useState<BookmarkOverride | null>(null);

  const isOwnPost =
    isAuthenticated && Boolean(authorId) && Boolean(user.id) && user.id === authorId;
  const hasReported =
    localReported ||
    Boolean(
      myReportsQuery.data?.some(
        (report) => report.targetType === 'POST' && report.postId === postId
      )
    );
  const useLikeOverride =
    likeOverride?.baseCount === likesCount && likeOverride.baseLiked === isLiked;
  const useBookmarkOverride = bookmarkOverride?.baseBookmarked === isBookmarked;
  const currentLikesCount = useLikeOverride ? likeOverride.count : likesCount;
  const currentIsLiked = useLikeOverride ? likeOverride.liked : isLiked;
  const currentIsBookmarked = useBookmarkOverride
    ? bookmarkOverride.bookmarked
    : isBookmarked;

  useEffect(() => {
    if (!notice) return;
    const timeout = setTimeout(() => setNotice(''), 2800);
    return () => clearTimeout(timeout);
  }, [notice]);

  const performLike = async () => {
    if (busy.current) return;
    if (!UUID_REGEX.test(postId)) {
      setNotice('Bài viết mẫu ngoại tuyến — vui lòng tải lại bảng tin từ máy chủ.');
      return;
    }
    busy.current = true;
    setIsBusy(true);
    const prevOverride = likeOverride;
    const optimisticLiked = !currentIsLiked;
    const optimisticCount = Math.max(
      0,
      currentLikesCount + (optimisticLiked ? 1 : -1)
    );
    setLikeOverride({
      baseCount: likesCount,
      baseLiked: isLiked,
      count: optimisticCount,
      liked: optimisticLiked,
    });
    try {
      const result = await likeMutation.mutateAsync(postId);
      setLikeOverride({
        baseCount: likesCount,
        baseLiked: isLiked,
        count: result.likes_count,
        liked: result.is_liked,
      });
      onLikeChanged?.({
        isLiked: result.is_liked,
        likesCount: result.likes_count,
      });
    } catch (error) {
      setLikeOverride(prevOverride);
      setNotice(
        error instanceof Error ? error.message : 'Không thể cập nhật lượt thích.'
      );
    } finally {
      busy.current = false;
      setIsBusy(false);
    }
  };

  const performBookmark = async () => {
    if (busy.current) return;
    if (!UUID_REGEX.test(postId)) {
      setNotice('Bài viết mẫu ngoại tuyến — vui lòng tải lại bảng tin từ máy chủ.');
      return;
    }
    busy.current = true;
    setIsBusy(true);
    const prevOverride = bookmarkOverride;
    const wasBookmarked = currentIsBookmarked;
    setBookmarkOverride({
      baseBookmarked: isBookmarked,
      bookmarked: !wasBookmarked,
    });
    try {
      const result = await bookmarkMutation.mutateAsync({
        targetType: 'POST',
        targetId: postId,
        isBookmarked: wasBookmarked,
      });
      setBookmarkOverride({
        baseBookmarked: isBookmarked,
        bookmarked: result.is_bookmarked,
      });
      onBookmarkChanged?.(result.is_bookmarked);
      setNotice(result.is_bookmarked ? 'Đã lưu vào mục Đã lưu' : 'Đã bỏ lưu');
    } catch (error) {
      setBookmarkOverride(prevOverride);
      setNotice(
        error instanceof Error
          ? error.message
          : 'Không thể lưu nội dung. Vui lòng thử lại.'
      );
    } finally {
      busy.current = false;
      setIsBusy(false);
    }
  };

  const handleLike = () => {
    if (!isAuthenticated) {
      requireAuth(
        'Vui lòng đăng nhập để thả tim bài viết và tương tác cùng cộng đồng làng nghề.',
        () => void performLike()
      );
      return;
    }
    void performLike();
  };

  const handleBookmark = () => {
    if (!isAuthenticated) {
      requireAuth(
        'Vui lòng đăng nhập để lưu nội dung yêu thích.',
        () => void performBookmark()
      );
      return;
    }
    void performBookmark();
  };

  const handleShare = async () => {
    const url =
      Platform.OS === 'web' && typeof window !== 'undefined'
        ? `${window.location.origin}/posts/${encodeURIComponent(postId)}`
        : ExpoLinking.createURL(`/posts/${encodeURIComponent(postId)}`);
    try {
      await Clipboard.setStringAsync(url);
      setNotice('Đã sao chép liên kết');
    } catch {
      setFallbackUrl(url);
    }
  };

  const handleOpenReport = () => {
    if (hasReported) {
      setNotice('Bạn đã báo cáo bài viết này trước đó.');
      return;
    }
    if (!isAuthenticated) {
      requireAuth(
        'Vui lòng đăng nhập để báo cáo bài viết vi phạm hoặc thông tin chưa chính xác.',
        () => {
          setReportError('');
          setReportModalOpen(true);
        }
      );
      return;
    }
    if (!isPostUuid) {
      setNotice('Bài viết mẫu ngoại tuyến — vui lòng tải lại bảng tin từ máy chủ.');
      return;
    }
    setReportError('');
    setReportModalOpen(true);
  };

  const handleSubmitReport = async (payload: {
    reason: ContentReportReason;
    description?: string;
  }) => {
    setReportError('');
    try {
      await reportMutation.mutateAsync({
        postId,
        reason: payload.reason,
        description: payload.description,
      });
      setLocalReported(true);
      setReportModalOpen(false);
      setNotice('Đã gửi báo cáo vi phạm để quản trị viên xem xét.');
    } catch (error) {
      if (isAppApiError(error) && error.statusCode === 409) {
        setLocalReported(true);
      }
      setReportError(
        error instanceof Error
          ? error.message
          : 'Không thể gửi báo cáo. Vui lòng thử lại.'
      );
    }
  };

  return (
    <View>
      <View style={styles.actions}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${currentIsLiked ? 'Bỏ thích' : 'Thích'} bài viết, ${currentLikesCount} lượt thích`}
          disabled={isBusy || likeMutation.isPending}
          onPress={handleLike}
          style={styles.action}
        >
          <ApexIcon
            name="heart"
            size={22}
            variant={currentIsLiked ? 'filled' : 'outline'}
            color={currentIsLiked ? colors.semantic.error : colors.text.secondary}
          />
          <Text style={[styles.actionLabel, currentIsLiked && styles.likedLabel]}>
            {formatLikeCount(currentLikesCount)}
          </Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={currentIsBookmarked ? 'Bỏ lưu bài viết' : 'Lưu bài viết'}
          disabled={isBusy || bookmarkMutation.isPending}
          onPress={handleBookmark}
          style={styles.action}
        >
          <ApexIcon
            name="bookmark"
            size={21}
            variant={currentIsBookmarked ? 'filled' : 'outline'}
            color={currentIsBookmarked ? colors.brand.jadeGreen : colors.text.secondary}
          />
          <Text
            style={[styles.actionLabel, currentIsBookmarked && styles.bookmarkedLabel]}
          >
            {currentIsBookmarked ? 'Đã lưu' : 'Lưu'}
          </Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Chia sẻ bài viết"
          onPress={() => void handleShare()}
          style={styles.action}
        >
          <ApexIcon name="share" size={21} color={colors.text.secondary} />
          <Text style={styles.actionLabel}>Chia sẻ</Text>
        </Pressable>
        {!isOwnPost && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={
              hasReported ? 'Đã báo cáo bài viết' : 'Báo cáo bài viết'
            }
            disabled={hasReported}
            onPress={handleOpenReport}
            style={styles.action}
          >
            <Ionicons
              name={hasReported ? 'flag' : 'flag-outline'}
              size={19}
              color={
                hasReported ? colors.semantic.warning : colors.text.secondary
              }
            />
            <Text
              style={[
                styles.actionLabel,
                hasReported && styles.reportedLabel,
              ]}
            >
              {hasReported ? 'Đã báo cáo' : 'Báo cáo'}
            </Text>
          </Pressable>
        )}
      </View>
      {notice ? (
        <Text accessibilityLiveRegion="polite" style={styles.notice}>
          {notice}
        </Text>
      ) : null}
      <Modal
        transparent
        visible={fallbackUrl !== null}
        animationType="fade"
        onRequestClose={() => setFallbackUrl(null)}
      >
        <View style={styles.backdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Sao chép liên kết</Text>
            <Text style={styles.modalDescription}>
              Chạm và giữ liên kết bên dưới để sao chép.
            </Text>
            <TextInput
              accessibilityLabel="Liên kết bài viết"
              editable={false}
              selectTextOnFocus
              value={fallbackUrl ?? ''}
              style={styles.urlInput}
            />
            <PrimaryButton
              label="Đóng"
              onPress={() => setFallbackUrl(null)}
              style={{ width: '100%', marginTop: 12 }}
            />
          </View>
        </View>
      </Modal>
      <ReportViolationModal
        visible={reportModalOpen}
        targetLabel="bài viết"
        isSubmitting={reportMutation.isPending}
        errorMessage={reportError}
        onClose={() => {
          setReportModalOpen(false);
          setReportError('');
        }}
        onSubmit={handleSubmitReport}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  actions: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    borderTopWidth: 1,
    borderTopColor: colors.border.subtle,
    gap: 8,
  },
  action: {
    minWidth: 44,
    minHeight: 44,
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
  },
  actionLabel: {
    color: colors.text.secondary,
    fontSize: 13,
    fontWeight: '500',
  },
  likedLabel: { color: colors.semantic.error, fontWeight: '700' },
  bookmarkedLabel: { color: colors.brand.jadeGreen, fontWeight: '700' },
  reportedLabel: { color: colors.semantic.warning, fontWeight: '700' },
  notice: {
    alignSelf: 'center',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 18,
    backgroundColor: colors.brand.deepGreen,
    color: colors.surface.white,
    fontSize: 12,
    marginBottom: 8,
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
    maxWidth: 360,
    backgroundColor: colors.surface.white,
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: colors.border.subtle,
  },
  modalTitle: {
    color: colors.brand.deepGreen,
    fontSize: 17,
    fontWeight: '700',
    textAlign: 'center',
  },
  modalDescription: {
    color: colors.text.secondary,
    fontSize: 13,
    textAlign: 'center',
    marginTop: 8,
  },
  urlInput: {
    color: colors.text.primary,
    backgroundColor: colors.surface.cream,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    borderRadius: 12,
    padding: 12,
    marginTop: 12,
  },
});
