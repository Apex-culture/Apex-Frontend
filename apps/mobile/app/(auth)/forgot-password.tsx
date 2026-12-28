import React, { useState } from 'react';
import { Platform, StyleSheet, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, radii } from '@apex/shared';
import {
  ApexHeader,
  ApexLotusMark,
  HeritageScreen,
  PrimaryButton,
  SERIF_FONT,
  SOFT_SHADOW,
} from '@/components/ui';
import { safeBack } from '@/utils/navigation';

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [step, setStep] = useState<'email' | 'otp' | 'done'>('email');
  const [otp, setOtp] = useState('');
  const [focusedField, setFocusedField] = useState<'email' | 'otp' | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSendOtp = () => {
    if (!email.trim().includes('@')) {
      setError('Vui lòng nhập địa chỉ email đã đăng ký.');
      return;
    }
    setError(null);
    setOtp('482910');
    setStep('otp');
  };

  const handleVerifyOtp = () => {
    if (otp.trim().length !== 6) {
      setError('Mã OTP gồm 6 chữ số.');
      return;
    }
    setError(null);
    setStep('done');
  };

  return (
    <HeritageScreen showTopClouds showBottomWave>
      <ApexHeader
        title="Quên mật khẩu"
        onBack={() => safeBack(router, '/(auth)/login')}
      />

      <View style={styles.headerBlock}>
        <ApexLotusMark size={46} />
        <Text style={styles.title}>Khôi phục mật khẩu</Text>
        <Text style={styles.subtitle}>
          Nhập email tài khoản để nhận mã xác thực OTP 6 chữ số.
        </Text>
      </View>

      <View style={[styles.card, SOFT_SHADOW]}>
        {step === 'email' && (
          <>
            <View style={styles.field}>
              <Text style={styles.label}>Email đăng ký</Text>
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
                    if (error) setError(null);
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

            {error && <Text style={styles.errorText}>{error}</Text>}

            <PrimaryButton
              label="Gửi mã OTP qua email"
              onPress={handleSendOtp}
              style={{ marginTop: 4 }}
            />
          </>
        )}

        {step === 'otp' && (
          <>
            <Text style={styles.desc}>
              Mã OTP xác thực đã gửi tới{' '}
              <Text style={styles.descBold}>{email.trim()}</Text>. Nhập mã 6 số bên dưới:
            </Text>
            <TextInput
              value={otp}
              onChangeText={(value) => {
                setOtp(value);
                if (error) setError(null);
              }}
              onFocus={() => setFocusedField('otp')}
              onBlur={() => setFocusedField(null)}
              keyboardType="number-pad"
              maxLength={6}
              placeholder="000000"
              placeholderTextColor={colors.text.secondary}
              style={[
                styles.otpInput,
                focusedField === 'otp' && styles.inputRowFocused,
              ]}
            />
            {error && <Text style={styles.errorText}>{error}</Text>}
            <PrimaryButton label="Xác nhận OTP" onPress={handleVerifyOtp} />
          </>
        )}

        {step === 'done' && (
          <>
            <View style={styles.successBox}>
              <Ionicons
                name="checkmark-circle"
                size={22}
                color={colors.brand.jadeGreen}
              />
              <Text style={styles.successText}>
                Xác thực OTP thành công! Bạn có thể quay lại đăng nhập ngay.
              </Text>
            </View>
            <PrimaryButton
              label="Quay lại Đăng nhập"
              onPress={() => router.replace('/(auth)/login')}
            />
          </>
        )}
      </View>
    </HeritageScreen>
  );
}

const styles = StyleSheet.create({
  headerBlock: {
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 18,
  },
  title: {
    fontSize: 23,
    lineHeight: 30,
    fontWeight: '700',
    fontFamily: SERIF_FONT,
    color: colors.brand.deepGreen,
    marginTop: 10,
  },
  subtitle: {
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
  desc: {
    fontSize: 14.5,
    color: colors.text.secondary,
    lineHeight: 21,
  },
  descBold: {
    fontWeight: '600',
    color: colors.brand.deepGreen,
  },
  otpInput: {
    height: 54,
    backgroundColor: '#F8F4E8',
    borderWidth: 1.5,
    borderColor: colors.border.subtle,
    borderRadius: 16,
    textAlign: 'center',
    letterSpacing: 8,
    fontSize: 22,
    fontWeight: '700',
    color: colors.brand.deepGreen,
  },
  errorText: {
    fontSize: 13,
    color: colors.semantic.error,
  },
  successBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.surface.jadeTint,
    borderRadius: radii.md,
    padding: 12,
  },
  successText: {
    flex: 1,
    fontSize: 13.5,
    fontWeight: '600',
    color: colors.brand.deepGreen,
    lineHeight: 20,
  },
});
