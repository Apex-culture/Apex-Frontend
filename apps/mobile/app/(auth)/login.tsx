import React, { useState } from 'react';
import { Pressable, SafeAreaView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useLocalSearchParams, useRouter, type Href } from 'expo-router';
import { colors, radii } from '@apex/shared';
import { ApexBrandHeader } from '@/components/ui/ApexLogo';
import { ApexHeader, PrimaryButton, SOFT_SHADOW, useResponsive } from '@/components/ui';
import { useMobileStore } from '@/services/MobileStoreContext';
import { AuthService } from '@/services/api';
import { safeBack } from '@/utils/navigation';

export default function LoginScreen() {
  const router = useRouter();
  const { returnUrl } = useLocalSearchParams<{ returnUrl?: string }>();
  const { signInWithAccount } = useMobileStore();
  const { screenPadding, maxContentWidth } = useResponsive();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('Nguyễn Mạnh');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async () => {
    if (submitting) return;
    setSubmitting(true);
    setErrorMessage('');
    try {
      const response =
        mode === 'login'
          ? await AuthService.login({ email, password })
          : await AuthService.register({
              fullName: name,
              email,
              password,
              role: 'MEMBER',
            });
      signInWithAccount(
        response.user.fullName ?? response.user.name ?? name,
        response.user.email
      );
      const destination =
        typeof returnUrl === 'string' &&
        returnUrl.startsWith('/') &&
        !returnUrl.startsWith('//') &&
        !returnUrl.startsWith('/\\')
          ? returnUrl
          : '/(tabs)';
      router.replace(destination as Href);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Không thể đăng nhập. Vui lòng thử lại.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View
        style={[
          styles.container,
          {
            paddingHorizontal: screenPadding,
            maxWidth: maxContentWidth,
            width: '100%',
            alignSelf: 'center',
          },
        ]}
      >
        <ApexHeader title="" onBack={() => safeBack(router)} />

        <ApexBrandHeader />

        <View style={[styles.card, SOFT_SHADOW]}>
          <View style={styles.tabs}>
            <Pressable
              onPress={() => setMode('login')}
              style={[styles.tab, mode === 'login' && styles.tabActive]}
            >
              <Text style={[styles.tabText, mode === 'login' && styles.tabTextActive]}>
                Đăng nhập
              </Text>
            </Pressable>
            <Pressable
              onPress={() => setMode('register')}
              style={[styles.tab, mode === 'register' && styles.tabActive]}
            >
              <Text style={[styles.tabText, mode === 'register' && styles.tabTextActive]}>
                Đăng ký
              </Text>
            </Pressable>
          </View>

          {mode === 'register' && (
            <View style={styles.field}>
              <Text style={styles.label}>Họ và tên</Text>
              <TextInput
                value={name}
                onChangeText={setName}
                placeholder="Nhập họ tên của bạn"
                style={styles.input}
              />
            </View>
          )}

          <View style={styles.field}>
            <Text style={styles.label}>Email hoặc Số điện thoại</Text>
            <TextInput
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              placeholder="email@domain.vn"
              style={styles.input}
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Mật khẩu</Text>
            <TextInput
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              placeholder="••••••••"
              style={styles.input}
            />
          </View>

          {mode === 'login' && (
            <Pressable
              onPress={() => router.push('/(auth)/forgot-password')}
              style={styles.forgotLink}
            >
              <Text style={styles.forgotText}>Quên mật khẩu? Nhận OTP qua email</Text>
            </Pressable>
          )}

          {errorMessage ? (
            <Text accessibilityRole="alert" style={styles.errorMessage}>
              {errorMessage}
            </Text>
          ) : null}

          <PrimaryButton
            label={mode === 'login' ? 'Đăng nhập' : 'Tạo tài khoản'}
            onPress={handleSubmit}
            disabled={submitting}
            loading={submitting}
            style={{ marginTop: 12 }}
          />
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surface.cream },
  container: {
    flex: 1,
    paddingVertical: 14,
    gap: 18,
  },
  card: {
    backgroundColor: colors.surface.white,
    borderRadius: radii.xl,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    padding: 20,
    gap: 12,
  },
  tabs: {
    flexDirection: 'row',
    backgroundColor: colors.surface.cream,
    borderRadius: radii.pill,
    padding: 4,
  },
  tab: { flex: 1, paddingVertical: 8, alignItems: 'center', borderRadius: radii.pill },
  tabActive: { backgroundColor: colors.brand.jadeGreen },
  tabText: { fontSize: 13.5, fontWeight: '600', color: colors.brand.deepGreen },
  tabTextActive: { color: colors.text.onPrimary },
  field: { gap: 5 },
  label: { fontSize: 12.5, fontWeight: '600', color: colors.brand.deepGreen },
  input: {
    backgroundColor: colors.surface.cream,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    borderRadius: radii.md,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 14,
    color: colors.text.primary,
  },
  forgotLink: { alignSelf: 'flex-end' },
  forgotText: { fontSize: 12.5, fontWeight: '600', color: colors.brand.jadeGreen },
  errorMessage: { color: colors.semantic.error, fontSize: 13, lineHeight: 18 },
});
