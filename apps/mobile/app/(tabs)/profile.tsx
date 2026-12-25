import React from 'react';
import {
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { BRAND_INFO, colors, radii, type UiDemoState } from '@apex/shared';
import {
  ApexIcon,
  HeritageMobileCanvas,
  HexagonFrame,
  PrimaryButton,
  SERIF_FONT,
  SOFT_SHADOW,
  SecondaryButton,
  TactilePressable,
  useResponsive,
} from '@/components/ui';
import { useMobileStore } from '@/services/MobileStoreContext';

const UI_STATES: UiDemoState[] = ['loaded', 'loading', 'empty', 'error'];

export default function ProfileScreen() {
  const router = useRouter();
  const {
    isAuthenticated,
    user,
    badges,
    signInDemo,
    logoutSession,
    requireAuth,
    uiState,
    setUiState,
  } = useMobileStore();
  const { screenPadding, maxContentWidth } = useResponsive();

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
          <View style={styles.topRow}>
            <Text style={styles.screenTitle}>Thành tích của bạn</Text>
            <TactilePressable
              onPress={() => router.push('/account/settings')}
              scaleTo={0.92}
              hitSlop={8}
              style={[
                {
                  width: 40,
                  height: 40,
                  borderRadius: 20,
                  backgroundColor: colors.surface.white,
                  borderWidth: 1,
                  borderColor: colors.border.subtle,
                  alignItems: 'center',
                  justifyContent: 'center',
                },
                SOFT_SHADOW,
              ]}
            >
              <ApexIcon
                name="settings"
                size={20}
                color={colors.brand.deepGreen}
              />
            </TactilePressable>
          </View>

          {/* Avatar & Stats matching 7. Thành tích */}
          <View style={styles.profileCard}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>
                {isAuthenticated ? user.avatar_initials : 'KH'}
              </Text>
            </View>
            <Text style={styles.name}>
              {isAuthenticated ? user.name : 'Khách khám phá'}
            </Text>
            <Text style={styles.sub}>{BRAND_INFO.slogan}</Text>

            {!isAuthenticated ? (
              <View style={{ width: '100%', gap: 8, marginTop: 10 }}>
                <PrimaryButton
                  label="Đăng nhập / Đăng ký"
                  onPress={() => router.push('/(auth)/login')}
                />
                <SecondaryButton
                  label="Dùng nhanh tài khoản Demo (Nguyễn Mạnh)"
                  onPress={() => signInDemo()}
                />
              </View>
            ) : (
              <View style={styles.statsRow}>
                <View style={styles.statBox}>
                  <ApexIcon
                    name="star"
                    size={22}
                    variant="filled"
                    color={colors.brand.gold}
                  />
                  <Text style={styles.statVal}>{user.points}</Text>
                  <Text style={styles.statLabel}>Điểm</Text>
                </View>
                <View style={styles.statBox}>
                  <ApexIcon
                    name="trophy"
                    size={22}
                    variant="filled"
                    color={colors.brand.gold}
                  />
                  <Text style={styles.statVal}>
                    {user.unlocked_badges.length}
                  </Text>
                  <Text style={styles.statLabel}>Huy hiệu</Text>
                </View>
                <View style={styles.statBox}>
                  <Ionicons
                    name="book-outline"
                    size={22}
                    color={colors.brand.jadeGreen}
                  />
                  <Text style={styles.statVal}>
                    {user.visited_village_ids.length}
                  </Text>
                  <Text style={styles.statLabel}>Làng nghề</Text>
                </View>
              </View>
            )}
          </View>

          {/* Hexagon Gold Badges matching 7. Thành tích */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Huy hiệu đạt được</Text>
            <Text style={styles.sectionMeta}>
              {user.unlocked_badges.length}/{badges.length}
            </Text>
          </View>
          <View style={styles.badgeGrid}>
            {badges.map((b) => {
              const unlocked = user.unlocked_badges.includes(b.id);
              return (
                <View
                  key={b.id}
                  style={[styles.badgeItem, !unlocked && { opacity: 0.48 }]}
                >
                  <HexagonFrame unlocked={unlocked}>
                    <Ionicons
                      name={unlocked ? 'ribbon' : 'lock-closed-outline'}
                      size={24}
                      color={
                        unlocked
                          ? colors.brand.jadeGreen
                          : colors.text.secondary
                      }
                    />
                  </HexagonFrame>
                  <Text numberOfLines={2} style={styles.badgeName}>
                    {b.name}
                  </Text>
                </View>
              );
            })}
          </View>

          {/* Encouraging Banner */}
          <View style={styles.encourageBanner}>
            <Ionicons name="sparkles" size={22} color={colors.brand.jadeGreen} />
            <Text style={styles.encourageText}>
              Cùng tiếp tục khám phá làng nghề và làm Quiz để nhận thêm huy hiệu di sản!
            </Text>
          </View>

          {/* Menu List */}
          <View style={styles.menuCard}>
            <Pressable
              onPress={() => router.push('/role-select')}
              style={styles.menuRow}
            >
              <Ionicons
                name="people-outline"
                size={20}
                color={colors.brand.jadeGreen}
              />
              <Text style={styles.menuLabel}>Đổi vai trò (Khám phá / Giáo viên / Nghệ nhân)</Text>
              <Ionicons
                name="chevron-forward"
                size={18}
                color={colors.text.secondary}
              />
            </Pressable>

            <Pressable
              onPress={() => router.push('/teacher')}
              style={styles.menuRow}
            >
              <Ionicons
                name="school-outline"
                size={20}
                color={colors.brand.jadeGreen}
              />
              <Text style={styles.menuLabel}>Không gian Giáo viên (Bài giảng 45 phút)</Text>
              <Ionicons
                name="chevron-forward"
                size={18}
                color={colors.text.secondary}
              />
            </Pressable>

            <Pressable
              onPress={() => router.push('/profile/saved')}
              style={styles.menuRow}
            >
              <Ionicons
                name="heart-outline"
                size={20}
                color={colors.brand.jadeGreen}
              />
              <Text style={styles.menuLabel}>Bộ sưu tập yêu thích</Text>
              <Ionicons
                name="chevron-forward"
                size={18}
                color={colors.text.secondary}
              />
            </Pressable>

            <Pressable
              onPress={() => router.push('/profile/history')}
              style={styles.menuRow}
            >
              <Ionicons
                name="time-outline"
                size={20}
                color={colors.brand.jadeGreen}
              />
              <Text style={styles.menuLabel}>Lịch sử khám phá</Text>
              <Ionicons
                name="chevron-forward"
                size={18}
                color={colors.text.secondary}
              />
            </Pressable>

            <Pressable
              onPress={() => router.push('/profile/achievements')}
              style={styles.menuRow}
            >
              <Ionicons
                name="trophy-outline"
                size={20}
                color={colors.brand.gold}
              />
              <Text style={styles.menuLabel}>Thành tích & Huy hiệu Di sản</Text>
              <Ionicons
                name="chevron-forward"
                size={18}
                color={colors.text.secondary}
              />
            </Pressable>

            <Pressable
              onPress={() =>
                requireAuth(
                  'Đăng nhập để gửi tư liệu và theo dõi trạng thái duyệt đóng góp cộng đồng.',
                  () => router.push('/contribute')
                )
              }
              style={styles.menuRow}
            >
              <Ionicons
                name="cloud-upload-outline"
                size={20}
                color={colors.brand.jadeGreen}
              />
              <Text style={styles.menuLabel}>Đóng góp câu chuyện & Tư liệu</Text>
              <Ionicons
                name="chevron-forward"
                size={18}
                color={colors.text.secondary}
              />
            </Pressable>

            <Pressable
              onPress={() => router.push('/account/support')}
              style={styles.menuRow}
            >
              <Ionicons
                name="help-circle-outline"
                size={20}
                color={colors.brand.jadeGreen}
              />
              <Text style={styles.menuLabel}>Trợ giúp & Phản hồi</Text>
              <Ionicons
                name="chevron-forward"
                size={18}
                color={colors.text.secondary}
              />
            </Pressable>

            <Pressable
              onPress={() => router.push('/account/settings')}
              style={styles.menuRow}
            >
              <Ionicons
                name="settings-outline"
                size={20}
                color={colors.brand.jadeGreen}
              />
              <Text style={styles.menuLabel}>Cài đặt ứng dụng</Text>
              <Ionicons
                name="chevron-forward"
                size={18}
                color={colors.text.secondary}
              />
            </Pressable>

            {isAuthenticated && (
              <Pressable
                onPress={async () => {
                  await logoutSession();
                  router.replace('/(tabs)');
                }}
                style={[styles.menuRow, { borderBottomWidth: 0 }]}
              >
                <Ionicons
                  name="log-out-outline"
                  size={20}
                  color={colors.semantic.error}
                />
                <Text
                  style={[styles.menuLabel, { color: colors.semantic.error }]}
                >
                  Đăng xuất (Về chế độ Khách)
                </Text>
              </Pressable>
            )}
          </View>

          {/* QA 4-State Simulator */}
          <View style={styles.qaBox}>
            <Text style={styles.qaTitle}>
              Chế độ Kiểm thử 4 trạng thái UI (Demo Team)
            </Text>
            <View style={styles.qaRow}>
              {UI_STATES.map((st) => (
                <Pressable
                  key={st}
                  onPress={() => setUiState(st)}
                  style={[
                    styles.qaBtn,
                    uiState === st && styles.qaBtnActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.qaBtnText,
                      uiState === st && { color: colors.surface.white },
                    ]}
                  >
                    {st}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    </HeritageMobileCanvas>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, zIndex: 2 },
  scroll: {
    paddingHorizontal: 18,
    paddingTop: 14,
    paddingBottom: 68,
    gap: 15,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  screenTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.brand.deepGreen,
    fontFamily: SERIF_FONT,
  },
  profileCard: {
    backgroundColor: 'rgba(255, 253, 245, 0.95)',
    borderRadius: 24,
    padding: 20,
    alignItems: 'center',
    gap: 4,
    ...SOFT_SHADOW,
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.surface.jadeTint,
    borderWidth: 2,
    borderColor: colors.brand.gold,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  avatarText: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.brand.deepGreen,
  },
  name: {
    fontSize: 21,
    fontWeight: '700',
    color: colors.brand.deepGreen,
    fontFamily: SERIF_FONT,
  },
  sub: { fontSize: 12.5, color: colors.brand.brown, fontWeight: '600' },
  statsRow: {
    flexDirection: 'row',
    width: '100%',
    justifyContent: 'space-around',
    marginTop: 14,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: colors.border.subtle,
  },
  statBox: { alignItems: 'center', gap: 2 },
  statVal: { fontSize: 18, fontWeight: '700', color: colors.brand.deepGreen },
  statLabel: { fontSize: 11.5, color: colors.text.secondary },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.brand.deepGreen,
    fontFamily: SERIF_FONT,
  },
  sectionMeta: { fontSize: 12.5, fontWeight: '700', color: colors.brand.jadeGreen },
  badgeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 10,
  },
  badgeItem: {
    width: '30%',
    alignItems: 'center',
    gap: 6,
  },
  badgeName: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.brand.deepGreen,
    textAlign: 'center',
  },
  encourageBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.surface.jadeTint,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.brand.jadeGreen,
    padding: 12,
  },
  encourageText: {
    flex: 1,
    fontSize: 12.5,
    fontWeight: '600',
    color: colors.brand.deepGreen,
    lineHeight: 18,
  },
  menuCard: {
    backgroundColor: colors.surface.white,
    borderRadius: 22,
    paddingHorizontal: 16,
    ...SOFT_SHADOW,
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.subtle,
  },
  menuLabel: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: colors.brand.deepGreen,
  },
  qaBox: {
    backgroundColor: colors.surface.parchment,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.brand.gold,
    padding: 14,
    gap: 8,
  },
  qaTitle: { fontSize: 12, fontWeight: '700', color: colors.brand.deepGreen },
  qaRow: { flexDirection: 'row', gap: 6 },
  qaBtn: {
    flex: 1,
    paddingVertical: 6,
    borderRadius: radii.pill,
    backgroundColor: colors.surface.white,
    alignItems: 'center',
  },
  qaBtnActive: { backgroundColor: colors.brand.jadeGreen },
  qaBtnText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: colors.brand.deepGreen,
    textTransform: 'capitalize',
  },
});
