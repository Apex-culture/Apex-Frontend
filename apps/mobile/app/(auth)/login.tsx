import React, { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, radii } from '@apex/shared';
import { ApexBrandHeader } from '@/components/ui/ApexLogo';
import { PrimaryButton } from '@/components/ui/Primitives';
import { useMobileStore } from '@/services/MobileStoreContext';

export default function LoginScreen() {
  const router = useRouter();
  const { login, register } = useMobileStore();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('minh.anh@apex-heritage.vn');
  const [password, setPassword] = useState('Explorer@123');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    if (loading) return;
    setError(null);
    if (!email.includes('@')) {
      setError('Vui lòng nhập email hợp lệ.');
      return;
    }
    if (password.length < 6) {
      setError('Mật khẩu phải có tối thiểu 6 ký tự.');
      return;
    }
    setLoading(true);
    const result =
      mode === 'login'
        ? await login(email, password)
        : await register({
            name: name.trim() || 'Người khám phá',
            email: email.trim(),
            password,
            role: 'explorer',
          });
    setLoading(false);
    if (!result.ok) {
      setError(result.errorMessage || 'Không thể xác thực tài khoản.');
      return;
    }
    router.replace('/(tabs)');
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={colors.brand.deepGreen} />
        </Pressable>

        <ApexBrandHeader />

        <View style={styles.card}>
          <View style={styles.tabs}>
            <Pressable
              onPress={() => setMode('login')}
              style={[styles.tab, mode === 'login' && styles.tabActive]}
            >
              <Text
                style={[
                  styles.tabText,
                  mode === 'login' && styles.tabTextActive,
                ]}
              >
                Đăng nhập
              </Text>
            </Pressable>
            <Pressable
              onPress={() => setMode('register')}
              style={[styles.tab, mode === 'register' && styles.tabActive]}
            >
              <Text
                style={[
                  styles.tabText,
                  mode === 'register' && styles.tabTextActive,
                ]}
              >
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

          {error ? <Text style={styles.errorText}>{error}</Text> : null}
          {loading ? (
            <ActivityIndicator color={colors.brand.jadeGreen} />
          ) : null}

          <PrimaryButton
            label={
              loading
                ? 'Đang xử lý...'
                : mode === 'login'
                ? 'Đăng nhập'
                : 'Tạo tài khoản'
            }
            onPress={handleSubmit}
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
    maxWidth: 430,
    width: '100%',
    alignSelf: 'center',
    padding: 20,
    gap: 18,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surface.white,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    alignItems: 'center',
    justifyContent: 'center',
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
  errorText: { fontSize: 12.5, fontWeight: '600', color: colors.semantic.error },
});
