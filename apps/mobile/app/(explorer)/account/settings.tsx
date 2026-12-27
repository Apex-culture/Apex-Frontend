import React, { useState } from 'react';
import {
  Alert,
  Image,
  Platform,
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
import {
  ApexHeader,
  HeritageMobileCanvas,
  SOFT_SHADOW,
  useResponsive,
} from '@/components/ui';
import { useMobileStore } from '@/services/MobileStoreContext';
import { useAppTheme } from '@/theme/useAppTheme';
import { safeBack } from '@/utils/navigation';

export default function SettingsScreen() {
  const router = useRouter();
  const { user, isAuthenticated, logoutSession, darkMode, toggleDarkMode } =
    useMobileStore();
  const theme = useAppTheme();
  const { screenPadding, maxContentWidth } = useResponsive();
  const [notifications, setNotifications] = useState(true);

  const showInfo = (title: string, message: string) => {
    if (Platform.OS === 'web') {
      window.alert(`${title}\n\n${message}`);
    } else {
      Alert.alert(title, message);
    }
  };

  return (
    <HeritageMobileCanvas showTopClouds showBottomWaves>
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

          <Pressable
            onPress={() => router.push('/(tabs)/profile')}
            style={[
              styles.accountCard,
              SOFT_SHADOW,
              {
                backgroundColor: theme.surfaceCardAlpha,
                borderColor: theme.border,
              },
            ]}
          >
            <View
              style={[
                styles.avatar,
                {
                  backgroundColor: theme.isDark
                    ? theme.surfaceMuted
                    : colors.surface.jadeTint,
                },
              ]}
            >
              {isAuthenticated && user.avatar_url ? (
                <Image
                  source={{ uri: user.avatar_url }}
                  style={styles.avatarImg}
                />
              ) : (
                <Text style={[styles.avatarText, { color: theme.textPrimary }]}>
                  {isAuthenticated ? user.avatar_initials : 'KH'}
                </Text>
              )}
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.accName, { color: theme.textPrimary }]}>
                {isAuthenticated ? user.name : 'Khách khám phá'}
              </Text>
              <Text
                style={[styles.accHandle, { color: theme.textSecondary }]}
                numberOfLines={1}
              >
                {isAuthenticated ? user.email : 'Chế độ xem tự do'}
              </Text>
            </View>
            <Ionicons
              name="chevron-forward"
              size={18}
              color={theme.textSecondary}
            />
          </Pressable>

          <View
            style={[
              styles.listCard,
              SOFT_SHADOW,
              {
                backgroundColor: theme.surfaceCardAlpha,
                borderColor: theme.border,
              },
            ]}
          >
            <View style={[styles.row, { borderBottomColor: theme.border }]}>
              <Ionicons
                name="notifications-outline"
                size={20}
                color={theme.accent}
              />
              <Text style={[styles.rowLabel, { color: theme.textPrimary }]}>
                Thông báo
              </Text>
              <Switch
                value={notifications}
                onValueChange={setNotifications}
                trackColor={{ false: theme.border, true: theme.accent }}
                thumbColor={colors.surface.white}
              />
            </View>

            <Pressable
              onPress={() =>
                showInfo(
                  'Ngôn ngữ',
                  'Ứng dụng hiện hỗ trợ mặc định Tiếng Việt cho toàn bộ nội dung di sản làng nghề.'
                )
              }
              style={[styles.row, { borderBottomColor: theme.border }]}
            >
              <Ionicons name="globe-outline" size={20} color={theme.accent} />
              <Text style={[styles.rowLabel, { color: theme.textPrimary }]}>
                Ngôn ngữ
              </Text>
              <Text style={[styles.rowValue, { color: theme.textSecondary }]}>
                Tiếng Việt
              </Text>
              <Ionicons
                name="chevron-forward"
                size={16}
                color={theme.textSecondary}
              />
            </Pressable>

            <View style={[styles.row, { borderBottomColor: theme.border }]}>
              <Ionicons name="moon-outline" size={20} color={theme.accent} />
              <Text style={[styles.rowLabel, { color: theme.textPrimary }]}>
                Chế độ tối
              </Text>
              <Switch
                value={darkMode}
                onValueChange={toggleDarkMode}
                trackColor={{ false: theme.border, true: theme.accent }}
                thumbColor={colors.surface.white}
              />
            </View>

            <Pressable
              onPress={() =>
                showInfo(
                  `Giới thiệu ${BRAND_INFO.name}`,
                  `${BRAND_INFO.slogan}\n${BRAND_INFO.tagline}`
                )
              }
              style={[styles.row, { borderBottomWidth: 0 }]}
            >
              <Ionicons
                name="information-circle-outline"
                size={20}
                color={theme.accent}
              />
              <View style={{ flex: 1 }}>
                <Text style={[styles.rowLabel, { color: theme.textPrimary }]}>
                  Giới thiệu {BRAND_INFO.name}
                </Text>
                <Text style={[styles.aboutSub, { color: theme.textSecondary }]}>
                  {BRAND_INFO.slogan} · {BRAND_INFO.tagline}
                </Text>
              </View>
              <Ionicons
                name="chevron-forward"
                size={16}
                color={theme.textSecondary}
              />
            </Pressable>
          </View>

          {isAuthenticated && (
            <Pressable
              onPress={async () => {
                await logoutSession();
                router.replace('/(tabs)');
              }}
              style={[
                styles.logoutBtn,
                theme.isDark && {
                  backgroundColor: 'rgba(192, 57, 43, 0.18)',
                  borderColor: 'rgba(231, 76, 60, 0.45)',
                },
              ]}
            >
              <Ionicons
                name="log-out-outline"
                size={18}
                color={colors.semantic.error}
              />
              <Text style={styles.logoutText}>Đăng xuất</Text>
            </Pressable>
          )}
        </ScrollView>
      </SafeAreaView>
    </HeritageMobileCanvas>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, zIndex: 2 },
  scroll: {
    paddingTop: 10,
    paddingBottom: 90,
    gap: 16,
  },
  accountCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: radii.xl,
    borderWidth: 1,
    padding: 14,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    borderWidth: 1.5,
    borderColor: colors.brand.gold,
  },
  avatarImg: {
    width: '100%',
    height: '100%',
  },
  avatarText: { fontSize: 17, fontWeight: '700' },
  accName: { fontSize: 16, fontWeight: '700' },
  accHandle: { fontSize: 12.5, marginTop: 2 },
  listCard: {
    borderRadius: radii.xl,
    borderWidth: 1,
    paddingHorizontal: 16,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 15,
    borderBottomWidth: 1,
  },
  rowLabel: { flex: 1, fontSize: 14.5, fontWeight: '600' },
  rowValue: { fontSize: 13.5 },
  aboutSub: { fontSize: 12, marginTop: 2, lineHeight: 17 },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: 'rgba(192, 57, 43, 0.08)',
    borderRadius: radii.pill,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: 'rgba(192, 57, 43, 0.25)',
  },
  logoutText: {
    fontSize: 14.5,
    fontWeight: '700',
    color: colors.semantic.error,
  },
});
