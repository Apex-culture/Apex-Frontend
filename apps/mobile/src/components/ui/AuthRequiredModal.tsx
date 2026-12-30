import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { usePathname, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, radii } from '@apex/shared';
import { useMobileStore } from '@/services/MobileStoreContext';
import { PrimaryButton, SecondaryButton } from './Buttons';
import { SERIF_FONT, SOFT_SHADOW } from './HeritageDecorations';

/**
 * Popup nhắc đăng nhập khi Khách bấm Lưu làng nghề / Bình luận / Đóng góp
 * (Bám sát prototype mobile-guest-auth-modal.png)
 */
export function AuthRequiredModal() {
  const router = useRouter();
  const pathname = usePathname();
  const { authPrompt, dismissAuthPrompt } = useMobileStore();

  return (
    <Modal
      transparent
      visible={authPrompt.visible}
      animationType="fade"
      onRequestClose={dismissAuthPrompt}
    >
      <View style={styles.backdrop}>
        <View style={[styles.card, SOFT_SHADOW]}>
          <View style={styles.iconCircle}>
            <Ionicons
              name={
                authPrompt.title?.toLowerCase().includes('bình luận')
                  ? 'chatbubble-ellipses-outline'
                  : authPrompt.title?.toLowerCase().includes('chia sẻ')
                    ? 'share-social-outline'
                    : 'bookmark-outline'
              }
              size={28}
              color={colors.brand.jadeGreen}
            />
          </View>

          <Text style={styles.eyebrow}>Dành cho Thành viên & Nghệ nhân</Text>
          <Text style={styles.title}>
            {authPrompt.title || 'Đăng nhập để lưu làng nghề'}
          </Text>
          <Text style={styles.body}>
            {authPrompt.reason ||
              'Hãy đăng nhập để lưu làng nghề vào mục Đã lưu, viết bình luận hỏi kinh nghiệm và lưu lịch trình từ AI.'}
          </Text>

          <PrimaryButton
            label="Đăng nhập ngay"
            onPress={() => {
              dismissAuthPrompt();
              router.push({
                pathname: '/(auth)/login',
                params: { returnUrl: pathname },
              });
            }}
            style={styles.primaryBtn}
          />
          <SecondaryButton
            label="Tạo tài khoản mới"
            onPress={() => {
              dismissAuthPrompt();
              router.push('/(auth)/register');
            }}
            style={styles.secondaryBtn}
          />
          <Pressable onPress={dismissAuthPrompt} style={styles.cancelBtn} hitSlop={8}>
            <Text style={styles.cancelText}>Để sau, tiếp tục xem tự do</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(24, 63, 50, 0.52)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  card: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: colors.surface.white,
    borderRadius: radii.xl,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    padding: 24,
    alignItems: 'center',
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.brand.goldSoft,
    borderWidth: 1.5,
    borderColor: colors.brand.gold,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  eyebrow: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.brand.deepGreen,
    marginBottom: 6,
  },
  title: {
    fontSize: 22,
    lineHeight: 29,
    fontWeight: '700',
    color: colors.brand.deepGreen,
    fontFamily: SERIF_FONT,
    textAlign: 'center',
  },
  body: {
    fontSize: 13.5,
    color: colors.text.secondary,
    textAlign: 'center',
    lineHeight: 20,
    marginTop: 8,
  },
  primaryBtn: {
    width: '100%',
    minHeight: 48,
    marginTop: 20,
  },
  secondaryBtn: {
    width: '100%',
    minHeight: 46,
    marginTop: 10,
    borderColor: colors.brand.gold,
  },
  cancelBtn: {
    marginTop: 14,
    paddingVertical: 4,
  },
  cancelText: {
    fontSize: 13.5,
    color: colors.brand.deepGreen,
    fontWeight: '500',
  },
});
