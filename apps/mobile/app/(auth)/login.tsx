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
import { useLocalSearchParams, useRouter, type Href } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { BRAND_INFO, colors, radii } from '@apex/shared';
import {
  ApexHeader,
  ApexLotusMark,
  HeritageScreen,
  PrimaryButton,
  SERIF_FONT,
  SOFT_SHADOW,
  SecondaryButton,
} from '@/components/ui';
import { useLoginMutation } from '@/hooks/queries';
import {
  mapApiRoleToUserRole,
  useMobileStore,
} from '@/services/MobileStoreContext';
import { isAppApiError } from '@/services/http/apiError';
import { safeBack } from '@/utils/navigation';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type LoginField = 'email' | 'password';

function getLoginFieldErrors(
  email: string,
  password: string
): Record<LoginField, string | null> {
  const trimmedEmail = email.trim();
  return {
    email: !trimmedEmail
      ? 'Vui lòng nhập email.'
      : !EMAIL_REGEX.test(trimmedEmail)
        ? 'Email chưa đúng định dạng.'
        : null,
    password: !password ? 'Vui lòng nhập mật khẩu.' : null,
  };
}

export default function LoginScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    registered?: string;
    email?: string;
    accountType?: string;
    returnUrl?: string;
  }>();
  const { completeAuthSession } = useMobileStore();
  const loginMutation = useLoginMutation();

  const [email, setEmail] = useState(
    typeof params.email === 'string' ? params.email : ''
  );
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [focusedField, setFocusedField] = useState<'email' | 'password' | null>(
    null
  );
  const [error, setError] = useState<string | null>(null);

  const registeredNotice =
    params.registered === '1'
      ? 'Đăng ký tài khoản thành công! Vui lòng đăng nhập để tiếp tục.'
      : null;

  const markTouched = (field: LoginField) => {
    setTouched((prev) => (prev[field] ? prev : { ...prev, [field]: true }));
  };

  const handleLogin = async () => {
    setTouched({ email: true, password: true });
    if (errors.email || errors.password) {
      return;
    }

    setAuthError(null);

    // Do NOT reveal minimum password length rules on login screen
    if (password.length < 8) {
      setAuthError('Email hoặc mật khẩu chưa đúng. Vui lòng kiểm tra lại.');
      return;
    }

    const trimmedEmail = email.trim();
    try {
      const response = await loginMutation.mutateAsync({
        email: trimmedEmail,
        password,
      });
      const mappedRole = mapApiRoleToUserRole(response.user.role);
      completeAuthSession({
        id: response.user.id,
        name: response.user.fullName ?? response.user.name,
        email: response.user.email,
        phone_number: response.user.phoneNumber ?? null,
        avatar_url: response.user.avatarUrl ?? null,
        bio: response.user.bio ?? null,
        role: mappedRole,
      });
      const returnUrl = params.returnUrl;
      const safeReturnUrl =
        typeof returnUrl === 'string' &&
        returnUrl.startsWith('/') &&
        !returnUrl.startsWith('//') &&
        !returnUrl.startsWith('/\\')
          ? (returnUrl as Href)
          : '/(tabs)';
      router.replace(mappedRole === 'admin' ? '/admin' : safeReturnUrl);
    } catch (err) {
      if (
        isAppApiError(err) &&
        (err.statusCode === 400 || err.statusCode === 401)
      ) {
        setAuthError('Email hoặc mật khẩu chưa đúng. Vui lòng kiểm tra lại.');
      } else {
        setAuthError(
          isAppApiError(err)
            ? err.message
            : 'Đăng nhập không thành công. Vui lòng thử lại.'
        );
      }
    }
  };

  return (
    <HeritageScreen showTopClouds showBottomWave>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.keyboardWrap}
      >
        <ApexHeader title="Đăng nhập" onBack={() => safeBack(router, '/')} />

        {/* Brand Logo & Welcome Header */}
        <View style={styles.brandHeader}>
          <ApexLotusMark size={54} />
          <Text style={styles.brandName}>{BRAND_INFO.name.toUpperCase()}</Text>
          <Text style={styles.welcomeTitle}>Chào mừng trở lại</Text>
          <Text style={styles.welcomeSubtitle}>
            Đăng nhập để lưu làng nghề, chia sẻ trải nghiệm và lập lịch trình
            AI.
          </Text>
        </View>

        {/* Login Form Card */}
        <View style={[styles.card, SOFT_SHADOW]}>
          {registeredNotice && (
            <View style={styles.successBanner}>
              <Ionicons
                name="checkmark-circle-outline"
                size={18}
                color={colors.brand.jadeGreen}
                style={{ marginTop: 1 }}
              />
              <Text style={styles.successText}>{registeredNotice}</Text>
            </View>
          )}

          {/* Email */}
          <View style={styles.field}>
            <Text style={styles.label}>Email</Text>
            <View
              style={[
                styles.inputRow,
                focusedField === 'email' && styles.inputRowFocused,
              ]}
            >
              <Ionicons
                name="mail-outline"
                size={19}
                color={
                  focusedField === 'email'
                    ? colors.brand.jadeGreen
                    : colors.text.secondary
                }
              />
              <TextInput
                value={email}
                onChangeText={(value) => {
                  setEmail(value);
                  if (authError) setAuthError(null);
                }}
                onFocus={() => setFocusedField('email')}
                onBlur={() => setFocusedField(null)}
                placeholder="minh.anh@apex-culture.vn"
                placeholderTextColor={colors.text.secondary}
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
                textContentType="emailAddress"
                style={styles.input}
              />
            </View>
            {touched.email && errors.email && (
              <View style={styles.inlineErrorRow}>
                <Ionicons
                  name="alert-circle-outline"
                  size={14}
                  color={colors.semantic.error}
                />
                <Text style={styles.inlineErrorText}>{errors.email}</Text>
              </View>
            )}
          </View>

          {/* Mật khẩu */}
          <View style={styles.field}>
            <Text style={styles.label}>Mật khẩu</Text>
            <View
              style={[
                styles.inputRow,
                focusedField === 'password' && styles.inputRowFocused,
              ]}
            >
              <Ionicons
                name="lock-closed-outline"
                size={19}
                color={
                  focusedField === 'password'
                    ? colors.brand.jadeGreen
                    : colors.text.secondary
                }
              />
              <TextInput
                value={password}
                onChangeText={(value) => {
                  setPassword(value);
                  if (authError) setAuthError(null);
                }}
                onFocus={() => setFocusedField('password')}
                onBlur={() => setFocusedField(null)}
                placeholder="••••••••••"
                placeholderTextColor={colors.text.secondary}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                textContentType="password"
                style={styles.input}
              />
              <Pressable
                onPress={() => setShowPassword((prev) => !prev)}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel={
                  showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'
                }
              >
                <Ionicons
                  name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                  size={20}
                  color={colors.text.secondary}
                />
              </Pressable>
            </View>
            {touched.password && errors.password && (
              <View style={styles.inlineErrorRow}>
                <Ionicons
                  name="alert-circle-outline"
                  size={14}
                  color={colors.semantic.error}
                />
                <Text style={styles.inlineErrorText}>{errors.password}</Text>
              </View>
            )}
          </View>

          <Pressable
            onPress={() => router.push('/(auth)/forgot-password')}
            style={styles.forgotLink}
            hitSlop={6}
          >
            <Text style={styles.forgotText}>Quên mật khẩu?</Text>
          </Pressable>

          {authError && (
            <View style={styles.errorBanner}>
              <Ionicons
                name="alert-circle-outline"
                size={16}
                color={colors.semantic.error}
              />
              <Text style={styles.errorText}>{authError}</Text>
            </View>
          )}

          <PrimaryButton
            label="Đăng nhập"
            onPress={() => void handleLogin()}
            loading={loginMutation.isPending}
            style={styles.submitBtn}
          />
        </View>

        {/* Footer Links */}
        <View style={styles.footer}>
          <Pressable
            onPress={() => router.push('/(auth)/register')}
            style={styles.registerLink}
            hitSlop={6}
          >
            <Text style={styles.registerPrompt}>
              Chưa có tài khoản?{' '}
              <Text style={styles.registerBold}>Đăng ký ngay</Text>
            </Text>
          </Pressable>

          <SecondaryButton
            label="Tiếp tục xem với tư cách Khách"
            onPress={() => router.replace('/(tabs)')}
            style={styles.guestBtn}
          />
        </View>
      </KeyboardAvoidingView>
    </HeritageScreen>
  );
}

const styles = StyleSheet.create({
  keyboardWrap: {
    flex: 1,
  },
  brandHeader: {
    alignItems: 'center',
    marginTop: 4,
    marginBottom: 20,
  },
  brandName: {
    fontSize: 24,
    fontWeight: '700',
    fontFamily: SERIF_FONT,
    color: colors.brand.deepGreen,
    letterSpacing: 1.4,
    marginTop: 4,
  },
  welcomeTitle: {
    fontSize: 24,
    lineHeight: 32,
    fontWeight: '700',
    fontFamily: SERIF_FONT,
    color: colors.brand.deepGreen,
    textAlign: 'center',
    marginTop: 12,
  },
  welcomeSubtitle: {
    fontSize: 13.5,
    lineHeight: 20,
    color: colors.text.secondary,
    textAlign: 'center',
    marginTop: 6,
    paddingHorizontal: 14,
  },
  card: {
    backgroundColor: colors.surface.white,
    borderRadius: radii.xl,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    padding: 20,
    gap: 14,
  },
  field: {
    gap: 6,
  },
  label: {
    fontSize: 14.5,
    fontWeight: '600',
    color: colors.brand.deepGreen,
  },
  requiredStar: {
    color: colors.semantic.error,
    fontWeight: '700',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    height: 50,
    backgroundColor: '#F8F4E8',
    borderWidth: 1.5,
    borderColor: colors.border.subtle,
    borderRadius: 16,
    paddingHorizontal: 14,
  },
  inputRowFocused: {
    backgroundColor: '#FFFFFF',
    borderColor: colors.brand.jadeGreen,
    ...Platform.select({
      web: {
        boxShadow: '0 0 0 3.5px rgba(23, 99, 75, 0.13)',
      },
      default: {
        shadowColor: colors.brand.jadeGreen,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.14,
        shadowRadius: 8,
        elevation: 2,
      },
    }),
  },
  input: {
    flex: 1,
    fontSize: 15.5,
    color: colors.text.primary,
    paddingVertical: 0,
  },
  inlineErrorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 1,
  },
  inlineErrorText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 16,
    color: colors.semantic.error,
    fontWeight: '500',
  },
  forgotLink: {
    alignSelf: 'flex-end',
    marginTop: -2,
  },
  forgotText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.brand.jadeGreen,
  },
  successBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    backgroundColor: colors.surface.jadeTint,
    borderRadius: radii.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  successText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '500',
    color: colors.brand.deepGreen,
    lineHeight: 18,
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
  submitBtn: {
    width: '100%',
    minHeight: 48,
    marginTop: 4,
  },
  footer: {
    alignItems: 'center',
    marginTop: 20,
    gap: 14,
  },
  registerLink: {
    paddingVertical: 4,
  },
  registerPrompt: {
    fontSize: 14,
    color: colors.text.secondary,
  },
  registerBold: {
    color: colors.brand.jadeGreen,
    fontWeight: '700',
  },
  guestBtn: {
    width: '100%',
    minHeight: 46,
    borderColor: colors.brand.gold,
  },
});
