import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { colors, radii, type UserRole } from '@apex/shared';
import {
  ApexIcon,
  PrimaryButton,
  SecondaryButton,
  SERIF_FONT,
  SOFT_SHADOW,
} from '@/components/ui';
import { useMobileStore } from '@/services/MobileStoreContext';

export interface RoleGuardProps {
  allowedRoles: UserRole[];
  title?: string;
  description?: string;
  children: React.ReactNode;
}

/**
 * Bảo vệ các Route Group yêu cầu đăng nhập & vai trò cụ thể ((explorer), (contributor)).
 * Không áp dụng cho (public) và (tabs) để giữ trải nghiệm mở cho người trẻ & giáo viên.
 */
export function RoleGuard({
  allowedRoles,
  title = 'Cần đăng nhập để tiếp tục',
  description = 'Đăng nhập tài khoản Apex để lưu bộ sưu tập, theo dõi huy hiệu di sản hoặc gửi tư liệu đóng góp.',
  children,
}: RoleGuardProps) {
  const router = useRouter();
  const { isAuthenticated, user } = useMobileStore();

  const hasAccess = isAuthenticated && allowedRoles.includes(user.role);

  if (!hasAccess) {
    return (
      <View style={styles.container}>
        <View style={[styles.card, SOFT_SHADOW]}>
          <ApexIcon name="user" size={28} variant="filled" tile tileSize={56} />
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.desc}>{description}</Text>
          <PrimaryButton
            label="Đăng nhập ngay"
            iconRight="arrow-forward"
            onPress={() => router.push('/(auth)/login')}
            style={{ width: '100%', marginTop: 14 }}
          />
          <SecondaryButton
            label="Quay lại khám phá"
            onPress={() => router.replace('/(tabs)')}
            style={{ width: '100%', marginTop: 10 }}
          />
        </View>
      </View>
    );
  }

  return <>{children}</>;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.surface.cream,
    justifyContent: 'center',
    padding: 20,
  },
  card: {
    backgroundColor: colors.surface.white,
    borderRadius: radii.xl,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    padding: 24,
    alignItems: 'center',
  },
  title: {
    fontFamily: SERIF_FONT,
    fontSize: 20,
    fontWeight: '700',
    color: colors.brand.deepGreen,
    textAlign: 'center',
    marginTop: 14,
  },
  desc: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.text.secondary,
    textAlign: 'center',
    marginTop: 8,
  },
});
