import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, radii, type UserRole } from '@apex/shared';
import {
  ApexIcon,
  ApexLotusMark,
  HeritagePillBadge,
  HeritageScreen,
  PrimaryButton,
  SERIF_FONT,
  SOFT_SHADOW,
  TactilePressable,
  type ApexIconName,
} from '@/components/ui';
import { useMobileStore } from '@/services/MobileStoreContext';

interface RoleOption {
  id: Extract<UserRole, 'explorer' | 'teacher' | 'contributor'>;
  title: string;
  badge: string;
  description: string;
  highlights: string;
  icon: ApexIconName;
  targetRoute: string;
}

const ROLE_OPTIONS: RoleOption[] = [
  {
    id: 'explorer',
    title: 'Người trẻ & Người khám phá',
    badge: 'Không cần đăng nhập',
    description:
      'Khám phá bản đồ làng nghề Việt Nam, xem quy trình thủ công, học thẻ nhanh và làm Quiz mở khóa Huy hiệu Di sản.',
    highlights: 'Bản đồ • Thư viện • Quiz Huy hiệu',
    icon: 'mapPin',
    targetRoute: '/(tabs)',
  },
  {
    id: 'teacher',
    title: 'Giáo viên & Giảng viên',
    badge: 'Giáo dục địa phương',
    description:
      'Truy cập bộ bài giảng 45 phút, chế độ trình chiếu chữ lớn độ tương phản cao và nguồn trích dẫn chính thức.',
    highlights: 'Slide trình chiếu • Nguồn trích dẫn • Quiz lớp học',
    icon: 'bookOpen',
    targetRoute: '/teacher',
  },
  {
    id: 'contributor',
    title: 'Nghệ nhân & Cộng tác viên',
    badge: 'Ghi công & Đồng thuận',
    description:
      'Gửi ảnh, video quy trình, câu chuyện đời nghề và xem trước hồ sơ trước khi biên tập viên xuất bản.',
    highlights: 'Đóng góp tư liệu • Xem trước • Cam kết phi thương mại',
    icon: 'camera',
    targetRoute: '/contribute',
  },
];

export default function RoleSelectScreen() {
  const router = useRouter();
  const { activeRole, selectRole } = useMobileStore();
  const [picked, setPicked] = useState<RoleOption['id']>(
    activeRole === 'teacher' || activeRole === 'contributor'
      ? activeRole
      : 'explorer'
  );

  const selectedOption =
    ROLE_OPTIONS.find((item) => item.id === picked) ?? ROLE_OPTIONS[0];

  const handleContinue = () => {
    selectRole(selectedOption.id);
    router.replace(selectedOption.targetRoute as any);
  };

  return (
    <HeritageScreen showTopClouds showBottomWave>
      <View style={styles.topBrand}>
        <ApexLotusMark size={46} />
        <Text style={styles.title}>Chọn vai trò trải nghiệm</Text>
        <Text style={styles.subtitle}>
          Apex cá nhân hóa không gian khám phá phù hợp nhất với mục đích của
          bạn. Bạn có thể đổi vai trò bất cứ lúc nào trong Hồ sơ.
        </Text>
      </View>

      <View style={styles.cards}>
        {ROLE_OPTIONS.map((item) => {
          const isSelected = picked === item.id;
          return (
            <TactilePressable
              key={item.id}
              onPress={() => setPicked(item.id)}
              scaleTo={0.975}
              accessibilityRole="button"
              accessibilityLabel={item.title}
              style={[
                styles.card,
                SOFT_SHADOW,
                isSelected && styles.cardActive,
              ]}
            >
              <View style={styles.cardHeader}>
                <ApexIcon
                  name={item.icon}
                  size={22}
                  variant="filled"
                  color={
                    isSelected ? colors.brand.jadeGreen : colors.brand.deepGreen
                  }
                  tile
                  tileSize={44}
                />
                <View style={{ flex: 1 }}>
                  <Text style={styles.cardTitle}>{item.title}</Text>
                  <HeritagePillBadge
                    label={item.badge}
                    variant={isSelected ? 'jade' : 'gold'}
                    showStar={false}
                    style={{ marginTop: 4 }}
                  />
                </View>
                <Ionicons
                  name={isSelected ? 'checkmark-circle' : 'ellipse-outline'}
                  size={24}
                  color={
                    isSelected ? colors.brand.jadeGreen : colors.border.subtle
                  }
                />
              </View>

              <Text style={styles.cardDesc}>{item.description}</Text>
              <Text style={styles.cardHighlights}>{item.highlights}</Text>
            </TactilePressable>
          );
        })}
      </View>

      <PrimaryButton
        label={`Tiếp tục với vai trò ${selectedOption.title.split('&')[0].trim()}`}
        iconRight="arrow-forward"
        onPress={handleContinue}
        style={{ marginTop: 18 }}
      />

      <View style={styles.adminHint}>
        <Text style={styles.adminHintText}>
          Biên tập viên / Quản trị viên CMS sử dụng cổng Web Admin chuyên biệt
          (apps/web-admin).
        </Text>
      </View>
    </HeritageScreen>
  );
}

const styles = StyleSheet.create({
  topBrand: {
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 18,
  },
  title: {
    fontFamily: SERIF_FONT,
    fontSize: 24,
    fontWeight: '700',
    color: colors.brand.deepGreen,
    textAlign: 'center',
    marginTop: 10,
  },
  subtitle: {
    fontSize: 13,
    lineHeight: 20,
    color: colors.text.secondary,
    textAlign: 'center',
    marginTop: 6,
    paddingHorizontal: 10,
  },
  cards: {
    gap: 12,
  },
  card: {
    backgroundColor: colors.surface.white,
    borderRadius: radii.xl,
    borderWidth: 1.5,
    borderColor: colors.border.subtle,
    padding: 14,
  },
  cardActive: {
    borderColor: colors.brand.jadeGreen,
    backgroundColor: '#FAFDFB',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.brand.deepGreen,
  },
  cardDesc: {
    fontSize: 13,
    lineHeight: 19,
    color: colors.text.primary,
    marginTop: 10,
  },
  cardHighlights: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.brand.jadeGreen,
    marginTop: 8,
  },
  adminHint: {
    marginTop: 14,
    paddingHorizontal: 8,
  },
  adminHintText: {
    fontSize: 12,
    color: colors.text.secondary,
    textAlign: 'center',
    lineHeight: 18,
  },
});
