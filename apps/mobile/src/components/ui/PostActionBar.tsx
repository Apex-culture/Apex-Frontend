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
import * as Clipboard from 'expo-clipboard';
import * as ExpoLinking from 'expo-linking';
import {
  useToggleBookmarkMutation,
  useTogglePostLikeMutation,
} from '@/hooks/queries/useApiQueries';
import { useMobileStore } from '@/services/MobileStoreContext';
import { ApexIcon } from './ApexIcon';
import { PrimaryButton } from './Buttons';

interface PostActionBarProps {
  postId: string;
  likesCount: number;
  isLiked: boolean;
  isBookmarked: boolean;
}

function formatLikeCount(count: number) {
  if (count < 1000) return String(count);
  const formatted = (count / 1000).toFixed(count >= 100_000 ? 0 : 1);
  return `${formatted.endsWith('.0') ? formatted.slice(0, -2) : formatted}K`;
}

export function PostActionBar({
  postId,
  likesCount,
  isLiked,
  isBookmarked,
}: PostActionBarProps) {
  const { isAuthenticated, requireAuth } = useMobileStore();
  const likeMutation = useTogglePostLikeMutation();
  const bookmarkMutation = useToggleBookmarkMutation();
  const busy = useRef(false);
  const [notice, setNotice] = useState('');
  const [fallbackUrl, setFallbackUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!notice) return;
    const timeout = setTimeout(() => setNotice(''), 2800);
    return () => clearTimeout(timeout);
  }, [notice]);

  const performLike = async () => {
    if (busy.current) return;
    busy.current = true;
    try {
      await likeMutation.mutateAsync(postId);
    } catch (error) {
      setNotice(
        error instanceof Error ? error.message : 'Không thể cập nhật lượt thích.'
      );
    } finally {
      busy.current = false;
    }
  };

  const performBookmark = async () => {
    if (busy.current) return;
    busy.current = true;
    try {
      const result = await bookmarkMutation.mutateAsync({
        targetType: 'POST',
        targetId: postId,
        isBookmarked,
      });
      setNotice(result.is_bookmarked ? 'Đã lưu vào mục Đã lưu' : 'Đã bỏ lưu');
    } catch (error) {
      setNotice(
        error instanceof Error
          ? error.message
          : 'Không thể lưu nội dung. Vui lòng thử lại.'
      );
    } finally {
      busy.current = false;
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

  return (
    <View>
      <View style={styles.actions}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${isLiked ? 'Bỏ thích' : 'Thích'} bài viết, ${likesCount} lượt thích`}
          disabled={busy.current || likeMutation.isPending}
          onPress={handleLike}
          style={styles.action}
        >
          <ApexIcon
            name="heart"
            size={22}
            variant={isLiked ? 'filled' : 'outline'}
            color={isLiked ? colors.semantic.error : colors.text.secondary}
          />
          <Text style={[styles.actionLabel, isLiked && styles.likedLabel]}>
            {formatLikeCount(likesCount)}
          </Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={isBookmarked ? 'Bỏ lưu bài viết' : 'Lưu bài viết'}
          disabled={busy.current || bookmarkMutation.isPending}
          onPress={handleBookmark}
          style={styles.action}
        >
          <ApexIcon
            name="bookmark"
            size={21}
            variant={isBookmarked ? 'filled' : 'outline'}
            color={isBookmarked ? colors.brand.jadeGreen : colors.text.secondary}
          />
          <Text style={[styles.actionLabel, isBookmarked && styles.bookmarkedLabel]}>
            {isBookmarked ? 'Đã lưu' : 'Lưu'}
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
