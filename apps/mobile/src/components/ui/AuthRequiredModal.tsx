import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { usePathname, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, radii } from '@apex/shared';
import { useMobileStore } from '@/services/MobileStoreContext';
import { PrimaryButton, SecondaryButton } from './Buttons';

/**
 * Popup nhắc đăng nhập khi Khách bấm Lưu bài viết / Lưu địa điểm / Đóng góp câu chuyện
 * (Bám sát User Story Map: "Hiện popup nhắc đăng nhập khi lưu/đóng góp")
 */
export function AuthRequiredModal() {
  const router = useRouter();
  const pathname = usePathname();
  const { authPrompt, dismissAuthPrompt, signInDemo } = useMobileStore();

  return (
    <Modal
      transparent
      visible={authPrompt.visible}
      animationType="fade"
      onRequestClose={dismissAuthPrompt}
    >
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <View style={styles.iconCircle}>
            <Ionicons
              name="person-circle-outline"
              size={34}
              color={colors.brand.jadeGreen}
            />
          </View>
          <Text style={styles.title}>Đăng nhập để tiếp tục</Text>
          <Text style={styles.body}>
            {authPrompt.reason ||
              'Bạn đang ở chế độ Khách. Đăng nhập để lưu làng nghề yêu thích, tích điểm huy hiệu và đóng góp tư liệu cộng đồng.'}
          </Text>
          <PrimaryButton
            label="Đăng nhập / Đăng ký"
            onPress={() => {
              dismissAuthPrompt();
              router.push({
                pathname: '/(auth)/login',
                params: { returnUrl: pathname },
              });
            }}
            style={{ width: '100%', marginTop: 12 }}
          />
          <SecondaryButton
            label="Vào nhanh tài khoản Demo (Nguyễn Mạnh)"
            onPress={() => signInDemo()}
            style={{ width: '100%', marginTop: 8 }}
          />
          <Pressable onPress={dismissAuthPrompt} style={{ marginTop: 10 }}>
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
    backgroundColor: 'rgba(24, 63, 50, 0.55)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  card: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: colors.surface.white,
    borderRadius: radii.xl,
    borderWidth: 1.5,
    borderColor: colors.brand.gold,
    padding: 24,
    alignItems: 'center',
  },
  iconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.surface.jadeTint,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  title: {
    fontSize: 19,
    fontWeight: '700',
    color: colors.brand.deepGreen,
    fontFamily: 'Georgia',
  },
  body: {
    fontSize: 13.5,
    color: colors.text.secondary,
    textAlign: 'center',
    lineHeight: 20,
    marginTop: 6,
  },
  cancelText: {
    fontSize: 13,
    color: colors.text.secondary,
    fontWeight: '500',
  },
});
