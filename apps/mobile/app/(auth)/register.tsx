import React, { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { colors, radii } from '@apex/shared';
import {
  ApexHeader,
  ApexLotusMark,
  HeritageScreen,
  PrimaryButton,
  SERIF_FONT,
  SOFT_SHADOW,
} from '@/components/ui';
import { useMobileStore } from '@/services/MobileStoreContext';

export default function RegisterScreen() {
  const router = useRouter();
  const { register } = useMobileStore();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'explorer' | 'contributor'>('explorer');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleRegister = async () => {
    if (loading) return;
    if (name.trim().length < 2) {
      setError('Vui lòng nhập họ và tên (tối thiểu 2 ký tự).');
      return;
    }
    if (!email.includes('@')) {
      setError('Vui lòng nhập địa chỉ email hợp lệ.');
      return;
    }
    if (password.length < 6) {
      setError('Mật khẩu phải có tối thiểu 6 ký tự.');
      return;
    }
    setError(null);
    setLoading(true);
    const result = await register({
      name: name.trim(),
      email: email.trim(),
      password,
      role,
    });
    setLoading(false);
    if (!result.ok) {
      setError(result.errorMessage || 'Đăng ký tài khoản thất bại.');
      return;
    }
    router.replace('/(tabs)');
  };

  return (
    <HeritageScreen showTopClouds showBottomWave>
      <ApexHeader title="Đăng ký" onBack={() => router.back()} />

      <View style={styles.logoWrap}>
        <ApexLotusMark size={52} />
        <Text style={styles.title}>Tham gia hành trình di sản</Text>
        <Text style={styles.subtitle}>
          Lưu làng nghề yêu thích, tích lũy Huy hiệu Di sản và đóng góp tư liệu
          cộng đồng.
        </Text>
      </View>

      <View style={[styles.card, SOFT_SHADOW]}>
        <Text style={styles.label}>Vai trò của bạn</Text>
        <View style={styles.roleRow}>
          <Pressable
            onPress={() => setRole('explorer')}
            style={[
              styles.roleBtn,
              role === 'explorer' && styles.roleBtnActive,
            ]}
          >
            <Text
              style={[
                styles.roleText,
                role === 'explorer' && styles.roleTextActive,
              ]}
            >
              Người khám phá
            </Text>
          </Pressable>
          <Pressable
            onPress={() => setRole('contributor')}
            style={[
              styles.roleBtn,
              role === 'contributor' && styles.roleBtnActive,
            ]}
          >
            <Text
              style={[
                styles.roleText,
                role === 'contributor' && styles.roleTextActive,
              ]}
            >
              Cộng tác viên / Nghệ nhân
            </Text>
          </Pressable>
        </View>

        <Text style={styles.label}>Họ và tên</Text>
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="Nguyễn Minh Anh"
          placeholderTextColor={colors.text.secondary}
          style={styles.input}
        />

        <Text style={styles.label}>Email</Text>
        <TextInput
          value={email}
          onChangeText={setEmail}
          placeholder="ban@example.com"
          placeholderTextColor={colors.text.secondary}
          keyboardType="email-address"
          autoCapitalize="none"
          style={styles.input}
        />

        <Text style={styles.label}>Mật khẩu</Text>
        <TextInput
          value={password}
          onChangeText={setPassword}
          placeholder="Tối thiểu 6 ký tự"
          placeholderTextColor={colors.text.secondary}
          secureTextEntry
          style={styles.input}
        />

        {error && <Text style={styles.errorText}>{error}</Text>}

        <PrimaryButton
          label="Tạo tài khoản"
          iconRight="arrow-forward"
          onPress={handleRegister}
          style={{ marginTop: 12 }}
        />

        <Pressable
          onPress={() => router.replace('/(auth)/login')}
          style={styles.switchLink}
        >
          <Text style={styles.switchText}>
            Đã có tài khoản?{' '}
            <Text style={styles.switchBold}>Đăng nhập ngay</Text>
          </Text>
        </Pressable>
      </View>
    </HeritageScreen>
  );
}

const styles = StyleSheet.create({
  logoWrap: {
    alignItems: 'center',
    marginBottom: 18,
  },
  title: {
    fontFamily: SERIF_FONT,
    fontSize: 22,
    fontWeight: '700',
    color: colors.brand.deepGreen,
    marginTop: 8,
  },
  subtitle: {
    fontSize: 13,
    lineHeight: 19,
    color: colors.text.secondary,
    textAlign: 'center',
    marginTop: 6,
    paddingHorizontal: 12,
  },
  card: {
    backgroundColor: colors.surface.white,
    borderRadius: radii.xl,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    padding: 18,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.brand.deepGreen,
    marginBottom: 6,
    marginTop: 10,
  },
  roleRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 4,
  },
  roleBtn: {
    flex: 1,
    paddingVertical: 9,
    paddingHorizontal: 10,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    backgroundColor: colors.surface.cream,
    alignItems: 'center',
  },
  roleBtnActive: {
    backgroundColor: colors.brand.jadeGreen,
    borderColor: colors.brand.jadeGreen,
  },
  roleText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.brand.deepGreen,
  },
  roleTextActive: {
    color: colors.text.onPrimary,
  },
  input: {
    height: 44,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    backgroundColor: colors.surface.cream,
    paddingHorizontal: 12,
    fontSize: 14,
    color: colors.text.primary,
  },
  errorText: {
    fontSize: 13,
    color: colors.semantic.error,
    marginTop: 8,
  },
  switchLink: {
    alignItems: 'center',
    marginTop: 14,
  },
  switchText: {
    fontSize: 13,
    color: colors.text.secondary,
  },
  switchBold: {
    color: colors.brand.jadeGreen,
    fontWeight: '700',
  },
});
