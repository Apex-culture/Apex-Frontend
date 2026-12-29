import React, { useRef, useState } from 'react';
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
import { colors, radii } from '@apex/shared';
import {
  useSharePostMutation,
  useToggleBookmarkMutation,
  useTogglePostLikeMutation,
} from '@/hooks/queries/useApiQueries';
import { SHARE_CAPTION_MAX_LENGTH } from '@/services/api/post.service';
import { useMobileStore } from '@/services/MobileStoreContext';
import { useAppTheme } from '@/theme/useAppTheme';
import { ApexIcon } from './ApexIcon';
import { SERIF_FONT } from './HeritageDecorations';
import { useResponsive } from './useResponsive';

export interface PostSharePreview {
  title: string;
  authorName: string;
  villageName?: string | null;
  thumbnailUrl?: string | null;
}

interface PostActionBarProps {
  postId: string;
  likesCount: number;
  isLiked: boolean;
  isBookmarked: boolean;
  sharesCount?: number;
  postPreview?: PostSharePreview;
  onLikeChanged?: (next: { isLiked: boolean; likesCount: number }) => void;
  onBookmarkChanged?: (isBookmarked: boolean) => void;
  onShareChanged?: (sharesCount: number) => void;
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

interface ShareOverride {
  baseCount: number;
  count: number;
}

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function formatCount(count: number) {
  if (count < 1000) return String(count);
  const formatted = (count / 1000).toFixed(count >= 100_000 ? 0 : 1);
  return `${formatted.endsWith('.0') ? formatted.slice(0, -2) : formatted}K`;
}

export function PostActionBar({
  postId,
  likesCount,
  isLiked,
  isBookmarked,
  sharesCount = 0,
  postPreview,
  onLikeChanged,
  onBookmarkChanged,
  onShareChanged,
}: PostActionBarProps) {
  const { isAuthenticated, user, requireAuth, showToast } = useMobileStore();
  const theme = useAppTheme();
  const { width, isTablet } = useResponsive();
  const likeMutation = useTogglePostLikeMutation();
  const bookmarkMutation = useToggleBookmarkMutation();
  const shareMutation = useSharePostMutation();
  const busy = useRef(false);
  const [isBusy, setIsBusy] = useState(false);
  const [likeOverride, setLikeOverride] = useState<LikeOverride | null>(null);
  const [bookmarkOverride, setBookmarkOverride] =
    useState<BookmarkOverride | null>(null);
  const [shareOverride, setShareOverride] = useState<ShareOverride | null>(
    null
  );
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [shareCaption, setShareCaption] = useState('');
  const [shareError, setShareError] = useState('');

  const useLikeOverride =
    likeOverride?.baseCount === likesCount &&
    likeOverride.baseLiked === isLiked;
  const useBookmarkOverride = bookmarkOverride?.baseBookmarked === isBookmarked;
  const useShareOverride = shareOverride?.baseCount === sharesCount;
  const currentLikesCount = useLikeOverride ? likeOverride.count : likesCount;
  const currentIsLiked = useLikeOverride ? likeOverride.liked : isLiked;
  const currentIsBookmarked = useBookmarkOverride
    ? bookmarkOverride.bookmarked
    : isBookmarked;
  const currentSharesCount = useShareOverride
    ? shareOverride.count
    : sharesCount;

  const trimmedCaption = shareCaption.trim();
  const captionOverLimit = trimmedCaption.length > SHARE_CAPTION_MAX_LENGTH;
  const canConfirmShare = !captionOverLimit && !shareMutation.isPending;
  const modalMaxWidth = Math.min(width - 32, isTablet ? 460 : 390);
  const bodyTextColor = theme.isDark ? theme.textPrimary : colors.text.primary;

  const performLike = async () => {
    if (busy.current) return;
    if (!UUID_REGEX.test(postId)) {
      showToast(
        'Bài viết mẫu ngoại tuyến — vui lòng tải lại bảng tin từ máy chủ.',
        'error'
      );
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
      showToast(
        error instanceof Error
          ? error.message
          : 'Không thể cập nhật lượt thích.',
        'error'
      );
    } finally {
      busy.current = false;
      setIsBusy(false);
    }
  };

  const performBookmark = async () => {
    if (busy.current) return;
    if (!UUID_REGEX.test(postId)) {
      showToast(
        'Bài viết mẫu ngoại tuyến — vui lòng tải lại bảng tin từ máy chủ.',
        'error'
      );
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
      showToast(
        result.is_bookmarked ? 'Đã lưu vào mục Đã lưu' : 'Đã bỏ lưu bài viết'
      );
    } catch (error) {
      setBookmarkOverride(prevOverride);
      showToast(
        error instanceof Error
          ? error.message
          : 'Không thể lưu nội dung. Vui lòng thử lại.',
        'error'
      );
    } finally {
      busy.current = false;
      setIsBusy(false);
    }
  };

  const openShareModal = () => {
    if (!UUID_REGEX.test(postId)) {
      showToast(
        'Bài viết mẫu ngoại tuyến — vui lòng tải lại bảng tin từ máy chủ.',
        'error'
      );
      return;
    }
    setShareCaption('');
    setShareError('');
    setShareModalOpen(true);
  };

  const handleCloseShareModal = () => {
    if (shareMutation.isPending) return;
    setShareModalOpen(false);
    setShareCaption('');
    setShareError('');
  };

  const handleConfirmShare = async () => {
    if (!canConfirmShare) return;
    setShareError('');
    try {
      const result = await shareMutation.mutateAsync({
        postId,
        caption: trimmedCaption || undefined,
      });
      setShareOverride({
        baseCount: sharesCount,
        count: result.sharesCount,
      });
      onShareChanged?.(result.sharesCount);
      setShareModalOpen(false);
      setShareCaption('');
      showToast('Đã chia sẻ bài viết lên trang cá nhân!');
    } catch (error) {
      setShareError(
        error instanceof Error
          ? error.message
          : 'Không thể chia sẻ bài viết. Vui lòng thử lại.'
      );
    }
  };

  const handleLike = () => {
    if (!isAuthenticated) {
      requireAuth(
        'Vui lòng đăng nhập để thả tim bài viết và tương tác cùng cộng đồng làng nghề.',
        () => void performLike(),
        'Đăng nhập để thích bài viết'
      );
      return;
    }
    void performLike();
  };

  const handleBookmark = () => {
    if (!isAuthenticated) {
      requireAuth(
        'Vui lòng đăng nhập để lưu nội dung yêu thích.',
        () => void performBookmark(),
        'Đăng nhập để lưu bài viết'
      );
      return;
    }
    void performBookmark();
  };

  const handleShare = () => {
    if (!isAuthenticated) {
      requireAuth(
        'Vui lòng đăng nhập để chia sẻ bài viết này lên trang cá nhân của bạn.',
        openShareModal,
        'Đăng nhập để chia sẻ bài viết'
      );
      return;
    }
    openShareModal();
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
            color={
              currentIsLiked ? colors.semantic.error : colors.text.secondary
            }
          />
          <Text
            style={[styles.actionLabel, currentIsLiked && styles.likedLabel]}
          >
            {formatCount(currentLikesCount)}
          </Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={
            currentIsBookmarked ? 'Bỏ lưu bài viết' : 'Lưu bài viết'
          }
          disabled={isBusy || bookmarkMutation.isPending}
          onPress={handleBookmark}
          style={styles.action}
        >
          <ApexIcon
            name="bookmark"
            size={21}
            variant={currentIsBookmarked ? 'filled' : 'outline'}
            color={
              currentIsBookmarked
                ? colors.brand.jadeGreen
                : colors.text.secondary
            }
          />
          <Text
            style={[
              styles.actionLabel,
              currentIsBookmarked && styles.bookmarkedLabel,
            ]}
          >
            {currentIsBookmarked ? 'Đã lưu' : 'Lưu'}
          </Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Chia sẻ bài viết lên trang cá nhân"
          disabled={shareMutation.isPending}
          onPress={handleShare}
          style={styles.action}
        >
          <ApexIcon name="share" size={21} color={colors.text.secondary} />
          <Text style={styles.actionLabel}>
            {currentSharesCount > 0
              ? `Chia sẻ (${formatCount(currentSharesCount)})`
              : 'Chia sẻ'}
          </Text>
        </Pressable>
      </View>

      {/* Facebook-style Repost to Personal Profile Modal */}
      <Modal
        transparent
        visible={shareModalOpen}
        animationType="fade"
        onRequestClose={handleCloseShareModal}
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
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: theme.textPrimary }]}>
                Chia sẻ về trang cá nhân
              </Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Đóng hộp thoại chia sẻ"
                onPress={handleCloseShareModal}
                hitSlop={8}
              >
                <Ionicons name="close" size={22} color={theme.textSecondary} />
              </Pressable>
            </View>

            <View style={styles.sharerRow}>
              {user.avatar_url ? (
                <Image
                  source={{ uri: user.avatar_url }}
                  style={styles.sharerAvatar}
                />
              ) : (
                <View
                  style={[
                    styles.sharerAvatar,
                    styles.sharerAvatarFallback,
                    { backgroundColor: theme.surfaceMuted },
                  ]}
                >
                  <Text
                    style={[
                      styles.sharerInitials,
                      { color: theme.textPrimary },
                    ]}
                  >
                    {user.avatar_initials}
                  </Text>
                </View>
              )}
              <View style={{ flex: 1 }}>
                <Text
                  style={[styles.sharerName, { color: theme.textPrimary }]}
                  numberOfLines={1}
                >
                  {user.name}
                </Text>
                <View style={styles.audiencePill}>
                  <Ionicons
                    name="person-circle-outline"
                    size={13}
                    color={colors.brand.jadeGreen}
                  />
                  <Text style={styles.audienceText}>
                    Đăng lại trên trang cá nhân
                  </Text>
                </View>
              </View>
            </View>

            <TextInput
              accessibilityLabel="Lời chia sẻ của bạn"
              multiline
              placeholder="Nói gì đó về bài viết này... (không bắt buộc)"
              placeholderTextColor={theme.textSecondary}
              value={shareCaption}
              onChangeText={(value) => {
                setShareCaption(value);
                if (shareError) setShareError('');
              }}
              editable={!shareMutation.isPending}
              style={[
                styles.captionInput,
                {
                  backgroundColor: theme.surface,
                  borderColor: captionOverLimit
                    ? colors.semantic.error
                    : theme.border,
                  color: bodyTextColor,
                },
              ]}
            />
            <View style={styles.counterRow}>
              {captionOverLimit ? (
                <Text style={styles.errorText}>
                  Lời chia sẻ tối đa {SHARE_CAPTION_MAX_LENGTH} ký tự.
                </Text>
              ) : (
                <View />
              )}
              <Text
                style={[
                  styles.charCount,
                  { color: theme.textSecondary },
                  captionOverLimit && styles.charCountError,
                ]}
              >
                {trimmedCaption.length}/{SHARE_CAPTION_MAX_LENGTH}
              </Text>
            </View>

            {postPreview ? (
              <View
                style={[
                  styles.previewBox,
                  {
                    backgroundColor: theme.surface,
                    borderColor: theme.border,
                  },
                ]}
              >
                {postPreview.thumbnailUrl ? (
                  <Image
                    source={{ uri: postPreview.thumbnailUrl }}
                    style={styles.previewThumb}
                  />
                ) : null}
                <View style={{ flex: 1, gap: 3 }}>
                  <Text
                    style={[styles.previewAuthor, { color: theme.textSecondary }]}
                    numberOfLines={1}
                  >
                    Bài viết gốc của {postPreview.authorName}
                    {postPreview.villageName
                      ? ` · ${postPreview.villageName}`
                      : ''}
                  </Text>
                  <Text
                    style={[styles.previewTitle, { color: theme.textPrimary }]}
                    numberOfLines={2}
                  >
                    {postPreview.title}
                  </Text>
                </View>
              </View>
            ) : null}

            {shareError ? (
              <Text accessibilityLiveRegion="polite" style={styles.modalError}>
                {shareError}
              </Text>
            ) : null}

            <View style={styles.modalButtons}>
              <Pressable
                accessibilityRole="button"
                onPress={handleCloseShareModal}
                disabled={shareMutation.isPending}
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
                accessibilityLabel="Xác nhận chia sẻ ngay"
                onPress={() => void handleConfirmShare()}
                disabled={!canConfirmShare}
                style={[
                  styles.modalShareBtn,
                  !canConfirmShare && styles.btnDisabled,
                ]}
              >
                {shareMutation.isPending ? (
                  <ActivityIndicator size="small" color={colors.surface.white} />
                ) : (
                  <Text style={styles.modalShareText}>Chia sẻ ngay</Text>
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
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(24, 63, 50, 0.55)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 18,
  },
  modalCard: {
    width: '100%',
    maxWidth: 390,
    backgroundColor: colors.surface.white,
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    gap: 12,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  modalTitle: {
    color: colors.brand.deepGreen,
    fontFamily: SERIF_FONT,
    fontSize: 18,
    fontWeight: '700',
  },
  sharerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  sharerAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  sharerAvatarFallback: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  sharerInitials: {
    fontSize: 14,
    fontWeight: '700',
  },
  sharerName: {
    fontSize: 14.5,
    fontWeight: '700',
  },
  audiencePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  audienceText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.brand.jadeGreen,
  },
  captionInput: {
    minHeight: 74,
    borderWidth: 1,
    borderRadius: 12,
    padding: 10,
    fontSize: 14,
    lineHeight: 20,
    textAlignVertical: 'top',
  },
  counterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: -6,
  },
  charCount: {
    fontSize: 12,
  },
  charCountError: {
    color: colors.semantic.error,
    fontWeight: '700',
  },
  errorText: {
    color: colors.semantic.error,
    fontSize: 12,
    fontWeight: '600',
  },
  previewBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderRadius: 14,
    padding: 10,
  },
  previewThumb: {
    width: 56,
    height: 56,
    borderRadius: 10,
  },
  previewAuthor: {
    fontSize: 11.5,
    fontWeight: '600',
  },
  previewTitle: {
    fontSize: 13.5,
    fontWeight: '700',
    lineHeight: 19,
  },
  modalError: {
    color: colors.semantic.error,
    fontSize: 12.5,
    fontWeight: '600',
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    marginTop: 2,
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
  modalShareBtn: {
    minHeight: 42,
    minWidth: 120,
    paddingHorizontal: 18,
    borderRadius: radii.pill,
    backgroundColor: colors.brand.jadeGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalShareText: {
    color: colors.surface.white,
    fontSize: 14,
    fontWeight: '700',
  },
  btnDisabled: {
    opacity: 0.45,
  },
});
