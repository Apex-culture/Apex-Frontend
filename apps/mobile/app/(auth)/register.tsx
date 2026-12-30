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

type RegisterField = 'fullName' | 'email' | 'password' | 'confirmPassword';

function getRegisterFieldErrors(values: {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
}): Record<RegisterField, string | null> {
  const trimmedName = values.fullName.trim();
  const trimmedEmail = values.email.trim();

  return {
    fullName: !trimmedName
      ? 'Vui lòng nhập họ và tên.'
      : trimmedName.length < 2
        ? 'Họ và tên cần ít nhất 2 ký tự.'
        : null,
    email: !trimmedEmail
      ? 'Vui lòng nhập email.'
      : !EMAIL_REGEX.test(trimmedEmail)
        ? 'Email chưa đúng định dạng.'
        : null,
    password: !values.password
      ? 'Vui lòng tạo mật khẩu.'
      : values.password.length < 8
        ? 'Mật khẩu cần tối thiểu 8 ký tự.'
        : null,
    confirmPassword: !values.confirmPassword
      ? 'Vui lòng nhập lại mật khẩu.'
      : values.confirmPassword !== values.password
        ? 'Mật khẩu xác nhận không khớp.'
        : null,
  };
}

export default function RegisterScreen() {
  const router = useRouter();
  const registerMutation = useRegisterMutation();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Artisan-specific fields
  const [phone, setPhone] = useState('');
  const [craftVillageType, setCraftVillageType] = useState('');
  const [artisanTitle, setArtisanTitle] = useState('');
  const [proofDoc, setProofDoc] = useState<ProofDocument | null>(null);
  const [focusedField, setFocusedField] = useState<string | null>(null);

  const [error, setError] = useState<string | null>(null);

  const clearError = () => {
    if (error) setError(null);
  };

  const clearServerError = () => {
    if (serverError) setServerError(null);
  };

  const handleSubmit = async () => {
    setTouched({
      fullName: true,
      email: true,
      password: true,
      confirmPassword: true,
    });

    if (Object.values(errors).some(Boolean)) {
      return;
    }

    setServerError(null);

    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim();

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
      setServerError(message);
    }
  };

  const getInputStateStyle = (field: RegisterField) => {
    if (!touched[field]) return null;
    return errors[field] ? styles.inputRowError : styles.inputRowValid;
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
            Các trường có dấu <Text style={styles.requiredStar}>*</Text> là bắt
            buộc.
          </Text>
        </Pressable>
      </HeritageScreen>
    );
  }

  // Step 2A: Member Registration Form
  if (accountType === 'member') {
    return (
      <HeritageScreen showTopClouds showBottomWave>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <ApexHeader
            title="Đăng ký Thành viên"
            onBack={() => {
              setError(null);
              setStep('role');
            }}
          />

          <View style={styles.stepPillWrap}>
            <View style={styles.stepPill}>
              <Text style={styles.stepPillText}>
                Bước 2 / 2 • Tài khoản Người dùng bình thường
              </Text>
            </View>
          </View>

          <View style={styles.introBlock}>
            <Text style={styles.introTitle}>Tham gia cộng đồng làng nghề</Text>
            <Text style={styles.introSubtitle}>
              Lưu địa điểm yêu thích, chia sẻ bài viết thực tế và tạo lịch trình cùng AI.
            </Text>
          </View>

          <View style={[styles.formCard, SOFT_SHADOW]}>
            <View style={styles.field}>
              <Text style={styles.label}>Họ và tên</Text>
              <View
                style={[
                  styles.inputRow,
                  focusedField === 'fullName' && styles.inputRowFocused,
                ]}
              >
                <Ionicons
                  name="person-outline"
                  size={19}
                  color={
                    focusedField === 'fullName'
                      ? colors.brand.jadeGreen
                      : colors.text.secondary
                  }
                />
                <TextInput
                  value={fullName}
                  onChangeText={(value) => {
                    setFullName(value);
                    clearError();
                  }}
                  onFocus={() => setFocusedField('fullName')}
                  onBlur={() => setFocusedField(null)}
                  placeholder="Nguyễn Minh Anh"
                  placeholderTextColor={colors.text.secondary}
                  style={styles.input}
                />
              </View>
            </View>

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
                    clearError();
                  }}
                  onFocus={() => setFocusedField('email')}
                  onBlur={() => setFocusedField(null)}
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
                    clearError();
                  }}
                  onFocus={() => setFocusedField('password')}
                  onBlur={() => setFocusedField(null)}
                  placeholder="••••••••••"
                  placeholderTextColor={colors.text.secondary}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  style={styles.input}
                />
                <Pressable onPress={() => setShowPassword((prev) => !prev)} hitSlop={8}>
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
              <View
                style={[
                  styles.inputRow,
                  focusedField === 'confirmPassword' && styles.inputRowFocused,
                ]}
              >
                <Ionicons
                  name="lock-closed-outline"
                  size={19}
                  color={
                    focusedField === 'confirmPassword'
                      ? colors.brand.jadeGreen
                      : colors.text.secondary
                  }
                />
                <TextInput
                  value={confirmPassword}
                  onChangeText={(value) => {
                    setConfirmPassword(value);
                    clearError();
                  }}
                  onFocus={() => setFocusedField('confirmPassword')}
                  onBlur={() => setFocusedField(null)}
                  placeholder="••••••••••"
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
                    name={showConfirmPassword ? 'eye-off-outline' : 'eye-outline'}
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

  // Step 2B: Artisan Registration Form
  return (
    <HeritageScreen showTopClouds showBottomWave>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ApexHeader
          title="Đăng ký Nghệ nhân"
          onBack={() => {
            setError(null);
            setStep('role');
          }}
        />

        <View style={styles.stepPillWrap}>
          <View style={styles.artisanStepPill}>
            <Text style={styles.artisanStepPillText}>Bước 2 / 2 • </Text>
            <Ionicons name="star" size={12} color={colors.brand.gold} />
            <Text style={styles.artisanStepPillText}>
              {' '}
              Xác thực Nghệ nhân & Xưởng nghề
            </Text>
          </View>
        </View>

        <View style={[styles.formCard, SOFT_SHADOW]}>
          {/* Họ và tên */}
          <View style={styles.field}>
            <Text style={styles.label}>Họ và tên</Text>
            <View
              style={[
                styles.plainInputWrap,
                focusedField === 'aFullName' && styles.inputRowFocused,
              ]}
            >
              <TextInput
                value={fullName}
                onChangeText={(value) => {
                  setFullName(value);
                  clearServerError();
                }}
                onFocus={() => setFocusedField('aFullName')}
                onBlur={() => setFocusedField(null)}
                placeholder="Trần Văn Bảy"
                placeholderTextColor={colors.text.secondary}
                style={styles.input}
              />
            </View>
          </View>

          {/* Email + Phone Row */}
          <View style={styles.twoColRow}>
            <View style={[styles.field, styles.halfCol]}>
              <Text style={styles.label}>Email</Text>
              <View
                style={[
                  styles.plainInputWrap,
                  focusedField === 'aEmail' && styles.inputRowFocused,
                ]}
              >
                <TextInput
                  value={email}
                  onChangeText={(value) => {
                    setEmail(value);
                    clearError();
                  }}
                  onFocus={() => setFocusedField('aEmail')}
                  onBlur={() => setFocusedField(null)}
                  placeholder="gom.tranbay@thanhha.vn"
                  placeholderTextColor={colors.text.secondary}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  style={styles.inputCompact}
                />
              </View>
            </View>

            <View style={[styles.field, styles.halfCol]}>
              <Text style={styles.label}>Số điện thoại</Text>
              <View
                style={[
                  styles.plainInputWrap,
                  focusedField === 'aPhone' && styles.inputRowFocused,
                ]}
              >
                <TextInput
                  value={phone}
                  onChangeText={(value) => {
                    setPhone(value);
                    clearError();
                  }}
                  onFocus={() => setFocusedField('aPhone')}
                  onBlur={() => setFocusedField(null)}
                  placeholder="0905 412 868"
                  placeholderTextColor={colors.text.secondary}
                  keyboardType="phone-pad"
                  style={styles.inputCompact}
                />
              </View>
            </View>
          </View>

          {/* Password + Confirm Password Row */}
          <View style={styles.twoColRow}>
            <View style={[styles.field, styles.halfCol]}>
              <Text style={styles.label}>Mật khẩu</Text>
              <View
                style={[
                  styles.plainInputWrap,
                  focusedField === 'aPassword' && styles.inputRowFocused,
                ]}
              >
                <TextInput
                  value={password}
                  onChangeText={(value) => {
                    setPassword(value);
                    clearError();
                  }}
                  onFocus={() => setFocusedField('aPassword')}
                  onBlur={() => setFocusedField(null)}
                  placeholder="••••••••"
                  placeholderTextColor={colors.text.secondary}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  style={styles.inputCompact}
                />
                <Pressable onPress={() => setShowPassword((prev) => !prev)} hitSlop={6}>
                  <Ionicons
                    name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                    size={17}
                    color={colors.text.secondary}
                  />
                </Pressable>
              </View>
            </View>

            <View style={[styles.field, styles.halfCol]}>
              <Text style={styles.label}>Xác nhận mật khẩu</Text>
              <View
                style={[
                  styles.plainInputWrap,
                  focusedField === 'aConfirmPassword' && styles.inputRowFocused,
                ]}
              >
                <TextInput
                  value={confirmPassword}
                  onChangeText={(value) => {
                    setConfirmPassword(value);
                    clearError();
                  }}
                  onFocus={() => setFocusedField('aConfirmPassword')}
                  onBlur={() => setFocusedField(null)}
                  placeholder="••••••••"
                  placeholderTextColor={colors.text.secondary}
                  secureTextEntry={!showConfirmPassword}
                  autoCapitalize="none"
                  style={styles.inputCompact}
                />
              )}
            </View>
            {touched.fullName && errors.fullName && (
              <InlineErrorText message={errors.fullName} />
            )}
          </View>

          {/* Email */}
          <View style={styles.field}>
            <Text style={styles.label}>Loại hình nghề & Làng nghề</Text>
            <View
              style={[
                styles.plainInputWrap,
                focusedField === 'aCraftVillage' && styles.inputRowFocused,
              ]}
            >
              <TextInput
                value={email}
                onChangeText={(value) => {
                  setEmail(value);
                  clearServerError();
                }}
                onFocus={() => setFocusedField('aCraftVillage')}
                onBlur={() => setFocusedField(null)}
                placeholder="VD: Nghề Gốm — Làng gốm Thanh Hà (Quảng Nam)"
                placeholderTextColor={colors.text.secondary}
                keyboardType="email-address"
                autoCapitalize="none"
                style={styles.input}
              />
              {touched.email && !errors.email && (
                <Ionicons
                  name="checkmark-circle"
                  size={18}
                  color={colors.brand.jadeGreen}
                />
              )}
            </View>
            {touched.email && errors.email && (
              <InlineErrorText message={errors.email} />
            )}
          </View>

          {/* Mật khẩu */}
          <View style={styles.field}>
            <Text style={styles.label}>Chức danh / Nghệ nhân chuyên môn</Text>
            <View
              style={[
                styles.plainInputWrap,
                focusedField === 'aTitle' && styles.inputRowFocused,
              ]}
            >
              <TextInput
                value={password}
                onChangeText={(value) => {
                  setPassword(value);
                  clearServerError();
                }}
                onFocus={() => setFocusedField('aTitle')}
                onBlur={() => setFocusedField(null)}
                placeholder="Nghệ nhân làm gốm"
                placeholderTextColor={colors.text.secondary}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                style={styles.input}
              />
              {touched.password && !errors.password && (
                <Ionicons
                  name="checkmark-circle"
                  size={18}
                  color={colors.brand.jadeGreen}
                />
              )}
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
            {touched.password && errors.password && (
              <InlineErrorText message={errors.password} />
            )}

            {/* Live Password Checklist (Mẫu B) */}
            <View style={styles.checklistBox}>
              <PasswordCheckRow met={hasMinLen} label="Từ 8 ký tự trở lên" />
              <PasswordCheckRow
                met={hasLetter}
                label="Có ít nhất 1 chữ cái"
              />
              <PasswordCheckRow met={hasNumber} label="Có ít nhất 1 chữ số" />
            </View>
          </View>

          {/* Xác nhận mật khẩu */}
          <View style={styles.field}>
            <Text style={styles.label}>
              Xác nhận mật khẩu <Text style={styles.requiredStar}>*</Text>
            </Text>
            <View
              style={[styles.inputRow, getInputStateStyle('confirmPassword')]}
            >
              <Ionicons
                name="lock-closed-outline"
                size={18}
                color={
                  touched.confirmPassword && errors.confirmPassword
                    ? colors.semantic.error
                    : colors.text.secondary
                }
              />
              <TextInput
                value={confirmPassword}
                onChangeText={(value) => {
                  setConfirmPassword(value);
                  clearServerError();
                }}
                onBlur={() => markTouched('confirmPassword')}
                placeholder="Nhập lại mật khẩu"
                placeholderTextColor={colors.text.secondary}
                secureTextEntry={!showConfirmPassword}
                autoCapitalize="none"
                style={styles.input}
              />
              {touched.confirmPassword && !errors.confirmPassword && (
                <Ionicons
                  name="checkmark-circle"
                  size={18}
                  color={colors.brand.jadeGreen}
                />
              )}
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
            {touched.confirmPassword && errors.confirmPassword && (
              <InlineErrorText message={errors.confirmPassword} />
            )}
          </View>

          {serverError && (
            <View style={styles.errorBanner}>
              <Ionicons
                name="alert-circle-outline"
                size={16}
                color={colors.semantic.error}
              />
              <Text style={styles.errorBannerText}>{serverError}</Text>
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

function InlineErrorText({ message }: { message: string }) {
  return (
    <View style={styles.inlineErrorRow}>
      <Ionicons
        name="alert-circle-outline"
        size={14}
        color={colors.semantic.error}
      />
      <Text style={styles.inlineErrorText}>{message}</Text>
    </View>
  );
}

function PasswordCheckRow({ met, label }: { met: boolean; label: string }) {
  return (
    <View style={styles.checkRow}>
      <Ionicons
        name={met ? 'checkmark-circle' : 'ellipse-outline'}
        size={14}
        color={met ? colors.brand.jadeGreen : colors.text.secondary}
      />
      <Text style={[styles.checkText, met && styles.checkTextMet]}>
        {label}
      </Text>
    </View>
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
  requiredStar: {
    color: colors.semantic.error,
    fontWeight: '700',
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
    fontSize: 14,
    fontWeight: '600',
    color: colors.brand.deepGreen,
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
  plainInputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 48,
    backgroundColor: '#F8F4E8',
    borderWidth: 1.5,
    borderColor: colors.border.subtle,
    borderRadius: 16,
    paddingHorizontal: 13,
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
  input: {
    flex: 1,
    fontSize: 14.5,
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
  checklistBox: {
    backgroundColor: colors.surface.cream,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    borderRadius: radii.md,
    paddingHorizontal: 12,
    paddingVertical: 9,
    gap: 5,
    marginTop: 2,
  },
  checkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  checkText: {
    fontSize: 12,
    color: colors.text.secondary,
  },
  checkTextMet: {
    color: colors.brand.jadeGreen,
    fontWeight: '600',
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
  errorBannerText: {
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
