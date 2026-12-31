import React, { useEffect, useState } from 'react';
import {
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, radii } from '@apex/shared';
import { useAppTheme } from '@/theme/useAppTheme';
import { PostCommentsSection } from './PostCommentsSection';
import { SOFT_SHADOW } from './HeritageDecorations';
import { useResponsive } from './useResponsive';

export interface CommentsSheetPostInfo {
  id: string;
  title: string;
  authorId?: string;
  likesCount?: number;
  commentsCount?: number;
  disabled?: boolean;
}

interface PostCommentsSheetProps {
  post: CommentsSheetPostInfo | null;
  onClose: () => void;
  onCommentsCountChanged?: (postId: string, nextCount: number) => void;
}

export function PostCommentsSheet({
  post,
  onClose,
  onCommentsCountChanged,
}: PostCommentsSheetProps) {
  const router = useRouter();
  const theme = useAppTheme();
  const { width, isTablet } = useResponsive();
  const sheetMaxWidth = isTablet ? 560 : Math.min(width, 520);
  const [androidKeyboardHeight, setAndroidKeyboardHeight] = useState(0);

  useEffect(() => {
    if (Platform.OS !== 'android') return;
    const showSub = Keyboard.addListener('keyboardDidShow', (e) => {
      setAndroidKeyboardHeight(e.endCoordinates?.height ?? 0);
    });
    const hideSub = Keyboard.addListener('keyboardDidHide', () => {
      setAndroidKeyboardHeight(0);
    });
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  return (
    <Modal
      transparent
      visible={post !== null}
      animationType="slide"
      onRequestClose={onClose}
    >
      <View
        style={[
          styles.overlay,
          Platform.OS === 'android' && androidKeyboardHeight > 0
            ? { paddingBottom: androidKeyboardHeight }
            : null,
        ]}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Đóng hộp thoại bình luận"
          onPress={onClose}
          style={styles.backdropTap}
        />
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.kavWrap}
          pointerEvents="box-none"
        >
          <View
            style={[
              styles.sheetContainer,
              { maxWidth: sheetMaxWidth },
            ]}
          >
          <View
            style={[
              styles.sheetCard,
              SOFT_SHADOW,
              {
                backgroundColor: theme.surfaceCard,
                borderColor: theme.border,
              },
            ]}
          >
            {/* Top Drag Handle */}
            <View style={styles.handleWrap}>
              <View style={styles.handleBar} />
            </View>

            {/* Facebook-style Engagement & Post Context Header */}
            {post ? (
              <View
                style={[styles.topBar, { borderBottomColor: theme.border }]}
              >
                <View style={styles.topBarLeft}>
                  <View style={styles.likePill}>
                    <Ionicons
                      name="heart"
                      size={13}
                      color={colors.semantic.error}
                    />
                    <Text
                      style={[
                        styles.likePillText,
                        { color: theme.textSecondary },
                      ]}
                    >
                      {post.likesCount ?? 0}
                    </Text>
                  </View>
                  <Text
                    style={[
                      styles.postTitleSnippet,
                      { color: theme.textPrimary },
                    ]}
                    numberOfLines={1}
                  >
                    {post.title}
                  </Text>
                </View>

                <View style={styles.topBarRight}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Xem chi tiết bài viết"
                    onPress={() => {
                      const targetId = post.id;
                      onClose();
                      router.push({
                        pathname: '/posts/[postId]',
                        params: { postId: targetId },
                      });
                    }}
                    style={styles.openPostBtn}
                  >
                    <Text style={styles.openPostText}>Bài viết</Text>
                    <Ionicons
                      name="open-outline"
                      size={13}
                      color={colors.brand.jadeGreen}
                    />
                  </Pressable>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Đóng bình luận"
                    onPress={onClose}
                    style={[
                      styles.closeBtn,
                      { backgroundColor: theme.surfaceMuted },
                    ]}
                  >
                    <Ionicons
                      name="close"
                      size={18}
                      color={theme.textPrimary}
                    />
                  </Pressable>
                </View>
              </View>
            ) : null}

            {/* Scrollable Threaded Comments + Sticky Bottom Composer */}
            {post ? (
              <PostCommentsSection
                key={post.id}
                postId={post.id}
                postAuthorId={post.authorId}
                initialCount={post.commentsCount ?? 0}
                disabled={Boolean(post.disabled)}
                mode="sheet"
                onCountChange={(nextCount) =>
                  onCommentsCountChanged?.(post.id, nextCount)
                }
                onBeforeAuthPrompt={onClose}
              />
            ) : null}
          </View>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(24, 63, 50, 0.54)',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  backdropTap: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  kavWrap: {
    flex: 1,
    width: '100%',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  sheetContainer: {
    width: '100%',
    height: '86%',
    maxHeight: 760,
    flexShrink: 1,
  },
  sheetCard: {
    flex: 1,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderWidth: 1,
    borderBottomWidth: 0,
    overflow: 'hidden',
  },
  handleWrap: {
    alignItems: 'center',
    paddingTop: 10,
    paddingBottom: 6,
  },
  handleBar: {
    width: 42,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(214, 184, 90, 0.7)',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    paddingHorizontal: 16,
    paddingBottom: 11,
    borderBottomWidth: 1,
  },
  topBarLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  likePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.surface.cream,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    borderRadius: radii.pill,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  likePillText: {
    fontSize: 12,
    fontWeight: '700',
  },
  postTitleSnippet: {
    flex: 1,
    fontSize: 13.5,
    fontWeight: '600',
  },
  topBarRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  openPostBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.surface.jadeTint,
    borderRadius: radii.pill,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  openPostText: {
    color: colors.brand.jadeGreen,
    fontSize: 12,
    fontWeight: '700',
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
