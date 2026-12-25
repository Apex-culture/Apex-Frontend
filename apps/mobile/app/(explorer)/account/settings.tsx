import React, { useState } from 'react';
import {
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { BRAND_INFO, colors, radii } from '@apex/shared';
import { ApexHeader, SOFT_SHADOW, useResponsive } from '@/components/ui';
import { useMobileStore } from '@/services/MobileStoreContext';
import { safeBack } from '@/utils/navigation';

export default function SettingsScreen() {
  const router = useRouter();
  const { user, isAuthenticated, logoutSession } = useMobileStore();
  const { screenPadding, maxContentWidth } = useResponsive();
  const [notifications, setNotifications] = useState(true);
  const [darkPreview, setDarkPreview] = useState(false);

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          {
            paddingHorizontal: screenPadding,
            maxWidth: maxContentWidth,
            width: '100%',
            alignSelf: 'center',
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <ApexHeader
          title="Cài đặt"
          onBack={() => safeBack(router, '/(tabs)/profile')}
        />

        <View style={[styles.accountCard, SOFT_SHADOW]}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {isAuthenticated ? user.avatar_initials : 'KH'}
            </Text>
          </View>
          <View>
            <Text style={styles.accName}>
              {isAuthenticated ? user.name : 'Khách khám phá'}
            </Text>
            <Text style={styles.accHandle}>
              {isAuthenticated ? user.handle : 'Chế độ xem tự do'}
            </Text>
          </View>
        </View>

        <View style={styles.listCard}>
          <View style={styles.row}>
            <Ionicons name="notifications-outline" size={20} color={colors.brand.jadeGreen} />
            <Text style={styles.rowLabel}>Thông báo</Text>
            <Switch
              value={notifications}
              onValueChange={setNotifications}
              trackColor={{ false: colors.border.subtle, true: colors.brand.jadeGreen }}
              thumbColor={colors.surface.white}
            />
          </View>

          <View style={styles.row}>
            <Ionicons name="globe-outline" size={20} color={colors.brand.jadeGreen} />
            <Text style={styles.rowLabel}>Ngôn ngữ</Text>
            <Text style={styles.rowValue}>Tiếng Việt</Text>
          </View>

          <View style={styles.row}>
            <Ionicons name="moon-outline" size={20} color={colors.brand.jadeGreen} />
            <Text style={styles.rowLabel}>Chế độ tối (Phase 2)</Text>
            <Switch
              value={darkPreview}
              onValueChange={setDarkPreview}
              trackColor={{ false: colors.border.subtle, true: colors.brand.jadeGreen }}
              thumbColor={colors.surface.white}
            />
          </View>

          <View style={[styles.row, { borderBottomWidth: 0 }]}>
            <Ionicons name="information-circle-outline" size={20} color={colors.brand.jadeGreen} />
            <View style={{ flex: 1 }}>
              <Text style={styles.rowLabel}>Giới thiệu {BRAND_INFO.name}</Text>
              <Text style={styles.aboutSub}>
                {BRAND_INFO.slogan} · {BRAND_INFO.tagline}
              </Text>
            </View>
          </View>
        </View>

        {isAuthenticated && (
          <Pressable
            onPress={async () => {
              await logoutSession();
              router.replace('/(tabs)');
            }}
            style={styles.logoutBtn}
          >
            <Ionicons name="log-out-outline" size={18} color={colors.semantic.error} />
            <Text style={styles.logoutText}>Đăng xuất</Text>
          </Pressable>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surface.cream },
  scroll: {
    paddingTop: 10,
    paddingBottom: 32,
    gap: 16,
  },
  accountCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.surface.white,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    padding: 14,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.surface.jadeTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontSize: 16, fontWeight: '700', color: colors.brand.deepGreen },
  accName: { fontSize: 16, fontWeight: '700', color: colors.brand.deepGreen },
  accHandle: { fontSize: 12.5, color: colors.text.secondary },
  listCard: {
    backgroundColor: colors.surface.white,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    paddingHorizontal: 14,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.subtle,
  },
  rowLabel: { flex: 1, fontSize: 14, fontWeight: '600', color: colors.brand.deepGreen },
  rowValue: { fontSize: 13, color: colors.text.secondary },
  aboutSub: { fontSize: 11.5, color: colors.text.secondary, marginTop: 2 },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 13,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.semantic.error,
    backgroundColor: colors.semantic.errorBg,
  },
  logoutText: { fontSize: 14, fontWeight: '700', color: colors.semantic.error },
});
