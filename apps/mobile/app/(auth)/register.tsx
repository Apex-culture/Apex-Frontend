import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, radii } from '@apex/shared';
import {
  ApexHeader,
  HeritageScreen,
  PrimaryButton,
  SERIF_FONT,
  SOFT_SHADOW,
} from '@/components/ui';
import { useRegisterMutation } from '@/hooks/queries';
import { isAppApiError } from '@/services/http/apiError';
import { safeBack } from '@/utils/navigation';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function RegisterScreen() {
  const router = useRouter();
  const registerMutation = useRegisterMutation();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const clearError = () => {
    if (error) setError(null);
  };

  const handleSubmit = async () => {
    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim();

    if (trimmedName.length < 2) {
      setError('Vui lòng nhập họ và tên (tối thiểu 2 ký tự).');
      return;
    }
    if (!EMAIL_REGEX.test(trimmedEmail)) {
      setError('Vui lòng nhập địa chỉ email hợp lệ.');
      return;
    }
    if (password.length < 8) {
      setError('Mật khẩu phải có tối thiểu 8 ký tự.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Mật khẩu xác nhận không khớp.');
      return;
    }

    setError(null);

    try {
      await registerMutation.mutateAsync({
        fullName: trimmedName,
        email: trimmedEmail,
        password,
        accountType: 'MEMBER',
      });

      router.replace({
        pathname: '/(auth)/login',
        params: {
          registered: '1',
          email: trimmedEmail,
        },
      });
    } catch (err) {
      const message = isAppApiError(err)
        ? err.message
        : 'Đăng ký không thành công. Vui lòng thử lại.';
      setError(message);
    }
  };

  return (
    <HeritageScreen showTopClouds showBottomWave>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ApexHeader
          title="Đăng ký tài khoản"
          onBack={() => safeBack(router, '/(auth)/login')}
        />

        <View style={styles.introBlock}>
          <Text style={styles.introTitle}>Tham gia cộng đồng làng nghề</Text>
          <Text style={styles.introSubtitle}>
            Tạo tài khoản nhanh để lưu làng nghề, chia sẻ trải nghiệm và lập
            lịch trình AI.
          </Text>
        </View>

        <View style={[styles.formCard, SOFT_SHADOW]}>
          <View style={styles.field}>
            <Text style={styles.label}>Họ và tên</Text>
            <View style={styles.inputRow}>
              <Ionicons
                name="person-outline"
                size={18}
                color={colors.text.secondary}
              />
              <TextInput
                value={fullName}
                onChangeText={(value) => {
                  setFullName(value);
                  clearError();
                }}
                placeholder="Nguyễn Minh Anh"
                placeholderTextColor={colors.text.secondary}
                style={styles.input}
              />
            </View>
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Email</Text>
            <View style={styles.inputRow}>
              <Ionicons
                name="mail-outline"
                size={18}
                color={colors.text.secondary}
              />
              <TextInput
                value={email}
                onChangeText={(value) => {
                  setEmail(value);
                  clearError();
                }}
                placeholder="minh.anh@apex-culture.vn"
                placeholderTextColor={colors.text.secondary}
                keyboardType="email-address"
                autoCapitalize="none"
                style={styles.input}
              />
            </View>
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Mật khẩu</Text>
            <View style={styles.inputRow}>
              <Ionicons
                name="lock-closed-outline"
                size={18}
                color={colors.text.secondary}
              />
              <TextInput
                value={password}
                onChangeText={(value) => {
                  setPassword(value);
                  clearError();
                }}
                placeholder="Tối thiểu 8 ký tự"
                placeholderTextColor={colors.text.secondary}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                style={styles.input}
              />
              <Pressable
                onPress={() => setShowPassword((prev) => !prev)}
                hitSlop={8}
              >
                <Ionicons
                  name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                  size={20}
                  color={colors.text.secondary}
                />
              </Pressable>
            </View>
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Xác nhận mật khẩu</Text>
            <View style={styles.inputRow}>
              <Ionicons
                name="lock-closed-outline"
                size={18}
                color={colors.text.secondary}
              />
              <TextInput
                value={confirmPassword}
                onChangeText={(value) => {
                  setConfirmPassword(value);
                  clearError();
                }}
                placeholder="Nhập lại mật khẩu"
                placeholderTextColor={colors.text.secondary}
                secureTextEntry={!showConfirmPassword}
                autoCapitalize="none"
                style={styles.input}
              />
              <Pressable
                onPress={() => setShowConfirmPassword((prev) => !prev)}
                hitSlop={8}
              >
                <Ionicons
                  name={
                    showConfirmPassword ? 'eye-off-outline' : 'eye-outline'
                  }
                  size={20}
                  color={colors.text.secondary}
                />
              </Pressable>
            </View>
          </View>

          {error && (
            <View style={styles.errorBanner}>
              <Ionicons
                name="alert-circle-outline"
                size={16}
                color={colors.semantic.error}
              />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}

          <PrimaryButton
            label="Hoàn tất đăng ký"
            onPress={() => void handleSubmit()}
            loading={registerMutation.isPending}
            style={styles.cardSubmitBtn}
          />
        </View>

        <View style={styles.artisanHintBanner}>
          <Ionicons
            name="shield-checkmark-outline"
            size={18}
            color={colors.brand.deepGreen}
            style={{ marginTop: 1 }}
          />
          <Text style={styles.artisanHintText}>
            Là nghệ nhân? Sau khi tạo tài khoản, bạn có thể gửi hồ sơ xác thực
            bất cứ lúc nào trong <Text style={styles.bold}>Hồ sơ</Text> →{' '}
            <Text style={styles.bold}>Đăng ký tick Nghệ nhân</Text>.
          </Text>
        </View>

        <Pressable
          onPress={() => router.replace('/(auth)/login')}
          style={styles.switchLink}
          hitSlop={6}
        >
          <Text style={styles.switchText}>
            Đã có tài khoản? <Text style={styles.switchBold}>Đăng nhập</Text>
          </Text>
        </Pressable>
      </KeyboardAvoidingView>
    </HeritageScreen>
  );
}

const styles = StyleSheet.create({
  introBlock: {
    alignItems: 'center',
    marginBottom: 18,
    paddingHorizontal: 8,
  },
  introTitle: {
    fontSize: 23,
    lineHeight: 31,
    fontWeight: '700',
    fontFamily: SERIF_FONT,
    color: colors.brand.deepGreen,
    textAlign: 'center',
  },
  introSubtitle: {
    fontSize: 13.5,
    lineHeight: 20,
    color: colors.text.secondary,
    textAlign: 'center',
    marginTop: 6,
  },
  formCard: {
    backgroundColor: colors.surface.white,
    borderRadius: radii.xl,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    padding: 18,
    gap: 14,
  },
  field: {
    gap: 6,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.brand.deepGreen,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    height: 46,
    backgroundColor: colors.surface.cream,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    borderRadius: radii.md,
    paddingHorizontal: 13,
  },
  input: {
    flex: 1,
    fontSize: 14.5,
    color: colors.text.primary,
    paddingVertical: 0,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.semantic.errorBg,
    borderRadius: radii.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  errorText: {
    flex: 1,
    fontSize: 13,
    color: colors.semantic.error,
    lineHeight: 18,
  },
  cardSubmitBtn: {
    width: '100%',
    minHeight: 48,
    marginTop: 4,
  },
  artisanHintBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    backgroundColor: colors.brand.goldSoft,
    borderWidth: 1,
    borderColor: colors.brand.gold,
    borderRadius: radii.lg,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginTop: 14,
  },
  artisanHintText: {
    flex: 1,
    fontSize: 12.5,
    lineHeight: 18,
    color: colors.brand.deepGreen,
  },
  bold: {
    fontWeight: '700',
  },
  switchLink: {
    alignItems: 'center',
    marginTop: 18,
    paddingVertical: 4,
  },
  switchText: {
    fontSize: 13.5,
    color: colors.text.secondary,
  },
  switchBold: {
    color: colors.brand.jadeGreen,
    fontWeight: '700',
  },
});
