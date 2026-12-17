import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, radii } from '@apex/shared';
import { useMobileStore } from '@/services/MobileStoreContext';
import { PrimaryButton, SecondaryButton } from './Primitives';

/**
 * Popup nhắc đăng nhập khi Khách bấm Lưu bài viết / Lưu địa điểm / Đóng góp câu chuyện
 * (Bám sát User Story Map: "Hiện popup nhắc đăng nhập khi lưu/đóng góp")
 */
export function AuthRequiredModal() {
  const router = useRouter();
  const { authPrompt, dismissAuthPrompt, login } = useMobileStore();
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const handleQuickExplorerLogin = async () => {
    if (loading) return;
    setLoading(true);
    setError(null);
    const res = await login('minh.anh@apex-heritage.vn', 'Explorer@123');
    setLoading(false);
    if (!res.ok) {
      setError(res.errorMessage || 'Đăng nhập nhanh thất bại.');
    }
  };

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
            <Ionicons name="person-circle-outline" size={34} color={colors.brand.jadeGreen} />
          </View>
          <Text style={styles.title}>Đăng nhập để tiếp tục</Text>
          <Text style={styles.body}>
            {authPrompt.reason ||
              'Bạn đang ở chế độ Khách. Đăng nhập để lưu làng nghề yêu thích, tích điểm huy hiệu và đóng góp tư liệu cộng đồng.'}
          </Text>
          {error ? (
            <Text style={[styles.cancelText, { color: colors.semantic.error, marginTop: 6 }]}>
              {error}
            </Text>
          ) : null}
          <PrimaryButton
            label="Đăng nhập / Đăng ký"
            onPress={() => {
              dismissAuthPrompt();
              router.push('/(auth)/login');
            }}
            style={{ width: '100%', marginTop: 12 }}
          />
          <SecondaryButton
            label={
              loading
                ? 'Đang đăng nhập...'
                : 'Đăng nhập nhanh Explorer (minh.anh)'
            }
            onPress={handleQuickExplorerLogin}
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
