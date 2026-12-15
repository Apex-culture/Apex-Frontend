import React, { useState } from 'react';
import {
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
import { PrimaryButton } from '@/components/ui/Primitives';

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('nguyen.manh@apex-heritage.vn');
  const [step, setStep] = useState<'email' | 'otp' | 'done'>('email');
  const [otp, setOtp] = useState('482910');

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={colors.brand.deepGreen} />
        </Pressable>

        <View style={styles.card}>
          <Text style={styles.title}>Khôi phục mật khẩu (OTP)</Text>

          {step === 'email' && (
            <>
              <Text style={styles.desc}>
                Nhập email đã đăng ký, hệ thống sẽ gửi mã OTP 6 chữ số để xác nhận.
              </Text>
              <TextInput
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                style={styles.input}
              />
              <PrimaryButton
                label="Gửi mã OTP qua email"
                onPress={() => setStep('otp')}
              />
            </>
          )}

          {step === 'otp' && (
            <>
              <Text style={styles.desc}>
                Mã OTP demo đã gửi tới {email}. Nhập mã 6 số (mặc định: 482910):
              </Text>
              <TextInput
                value={otp}
                onChangeText={setOtp}
                keyboardType="number-pad"
                maxLength={6}
                style={[styles.input, { textAlign: 'center', letterSpacing: 6, fontWeight: '700' }]}
              />
              <PrimaryButton
                label="Xác nhận OTP"
                onPress={() => setStep('done')}
              />
            </>
          )}

          {step === 'done' && (
            <>
              <Text style={styles.success}>
                ✓ Xác thực OTP thành công! Bạn có thể quay lại đăng nhập ngay.
              </Text>
              <PrimaryButton
                label="Quay lại Đăng nhập"
                onPress={() => router.replace('/(auth)/login')}
              />
            </>
          )}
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
    gap: 16,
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
    padding: 22,
    gap: 14,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.brand.deepGreen,
    fontFamily: 'Georgia',
  },
  desc: { fontSize: 13.5, color: colors.text.secondary, lineHeight: 20 },
  input: {
    backgroundColor: colors.surface.cream,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    borderRadius: radii.md,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
  },
  success: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.brand.jadeGreen,
    lineHeight: 21,
  },
});
