import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { colors, radii } from '@apex/shared';
import {
  ApexHeader,
  ApexIcon,
  HeritagePillBadge,
  HeritageScreen,
  PrimaryButton,
  SERIF_FONT,
  SOFT_SHADOW,
  type ApexIconName,
} from '@/components/ui';
import { safeBack } from '@/utils/navigation';

const PRINCIPLES: Array<{ icon: ApexIconName; title: string; desc: string }> = [
  {
    icon: 'heart',
    title: '100% Phi thương mại — Tôn vinh người giữ nghề',
    desc: 'Apex không bán hàng, không gắn giỏ hàng hay quảng cáo thương mại lên câu chuyện của nghệ nhân. Nghệ nhân luôn được tôn vinh là chủ thể di sản văn hóa.',
  },
  {
    icon: 'star',
    title: 'Ghi công trọn vẹn & Vĩnh viễn (attribution_name)',
    desc: 'Mọi hình ảnh, video quy trình và câu chuyện đời nghề đều hiển thị đầy đủ họ tên nghệ nhân, danh hiệu và làng nghề gốc.',
  },
  {
    icon: 'bookOpen',
    title: 'Đồng thuận trước khi xuất bản (consent_verified)',
    desc: 'Không một hồ sơ hay tư liệu nào được công khai nếu chưa có sự đồng thuận rõ ràng của nghệ nhân và bước Xem trước (Preview).',
  },
  {
    icon: 'helpCircle',
    title: 'Hỗ trợ biên tập hiện trường (Assisted CMS)',
    desc: 'Nghệ nhân lớn tuổi không cần tự thao tác phức tạp — đội ngũ cộng tác viên & biên tập viên Apex sẽ hỗ trợ ghi hình, làm phụ đề và gửi bản xem trước.',
  },
];

export default function ContributorGuidelinesScreen() {
  const router = useRouter();

  return (
    <HeritageScreen showTopClouds showBottomWave>
      <ApexHeader title="Quyền ghi công & Đạo đức" onBack={() => safeBack(router, '/contribute')} />

      <HeritagePillBadge
        label="Chuẩn Đạo đức Số hóa Di sản Apex"
        variant="gold"
        style={{ marginBottom: 14 }}
      />

      <Text style={styles.lead}>
        Mọi tư liệu đóng góp vào Thư viện Di sản Làng nghề Việt Nam đều được bảo
        vệ bởi 4 cam kết bất biến:
      </Text>

      <View style={styles.list}>
        {PRINCIPLES.map((p) => (
          <View key={p.title} style={[styles.card, SOFT_SHADOW]}>
            <View style={styles.cardHead}>
              <ApexIcon name={p.icon} size={20} variant="filled" tile tileSize={40} />
              <Text style={styles.cardTitle}>{p.title}</Text>
            </View>
            <Text style={styles.cardDesc}>{p.desc}</Text>
          </View>
        ))}
      </View>

      <PrimaryButton
        label="Bắt đầu gửi tư liệu di sản"
        iconRight="arrow-forward"
        onPress={() => router.push('/contribute/new')}
        style={{ marginTop: 18 }}
      />
    </HeritageScreen>
  );
}

const styles = StyleSheet.create({
  lead: {
    fontFamily: SERIF_FONT,
    fontSize: 17,
    lineHeight: 25,
    color: colors.brand.deepGreen,
    marginBottom: 14,
  },
  list: {
    gap: 12,
  },
  card: {
    backgroundColor: colors.surface.white,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    padding: 14,
  },
  cardHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  cardTitle: {
    flex: 1,
    fontSize: 15,
    fontWeight: '700',
    color: colors.brand.deepGreen,
  },
  cardDesc: {
    fontSize: 14,
    lineHeight: 21,
    color: colors.text.primary,
    marginTop: 8,
  },
});
