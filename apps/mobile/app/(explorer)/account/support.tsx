import React, { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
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
} from '@/components/ui';
import { useMobileStore } from '@/services/MobileStoreContext';

const FAQS = [
  {
    q: 'Apex có bán sản phẩm thủ công không?',
    a: 'Không. Apex là thư viện số di sản văn hóa 100% phi thương mại, tôn vinh nghệ nhân với vai trò người nắm giữ và truyền tải di sản.',
  },
  {
    q: 'Làm sao để mở khóa Huy hiệu Di sản?',
    a: 'Hoàn thành bài trắc nghiệm (Quiz) tại trang chi tiết từng làng nghề với điểm từ 80% trở lên.',
  },
  {
    q: 'Tôi có thể đóng góp ảnh/video về làng nghề quê mình không?',
    a: 'Có. Bạn vào mục Đóng góp tư liệu, cung cấp nguồn ghi công rõ ràng và xác nhận đồng thuận của nghệ nhân (consent_verified) để biên tập viên thẩm định.',
  },
];

export default function SupportScreen() {
  const router = useRouter();
  const { isAuthenticated, requireAuth, submitFeedback } = useMobileStore();
  const [feedback, setFeedback] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSendFeedback = () => {
    requireAuth('Đăng nhập để gửi phản hồi chỉnh sửa tư liệu.', async () => {
      if (sending) return;
      setSending(true);
      setError(null);
      const res = await submitFeedback({
        category: 'CONTENT_CORRECTION',
        subject: 'Góp ý từ ứng dụng di động',
        message: feedback.trim(),
      });
      setSending(false);
      if (!res.ok) {
        setError(res.errorMessage || 'Không thể gửi phản hồi.');
        return;
      }
      setSubmitted(true);
      setFeedback('');
    });
  };

  return (
    <HeritageScreen showTopClouds showBottomWave>
      <ApexHeader title="Trợ giúp & Phản hồi" onBack={() => router.back()} />

      <HeritagePillBadge
        label="Hỗ trợ cộng đồng Di sản Apex"
        variant="jade"
        showStar={false}
        style={{ marginBottom: 14 }}
      />

      <Text style={styles.sectionTitle}>Câu hỏi thường gặp</Text>
      <View style={styles.faqList}>
        {FAQS.map((item) => (
          <View key={item.q} style={[styles.faqCard, SOFT_SHADOW]}>
            <View style={styles.faqHeader}>
              <ApexIcon name="helpCircle" size={18} color={colors.brand.jadeGreen} />
              <Text style={styles.faqQ}>{item.q}</Text>
            </View>
            <Text style={styles.faqA}>{item.a}</Text>
          </View>
        ))}
      </View>

      <Text style={[styles.sectionTitle, { marginTop: 20 }]}>
        Gửi phản hồi chỉnh sửa tư liệu
      </Text>
      <View style={[styles.feedbackCard, SOFT_SHADOW]}>
        <TextInput
          value={feedback}
          onChangeText={(t) => {
            setFeedback(t);
            setSubmitted(false);
          }}
          placeholder="Nhập góp ý về nội dung lịch sử, thuật ngữ hoặc báo lỗi giao diện..."
          placeholderTextColor={colors.text.secondary}
          multiline
          numberOfLines={4}
          style={styles.textarea}
        />
        {error ? (
          <Text style={[styles.thanks, { color: colors.semantic.error }]}>
            {error}
          </Text>
        ) : null}
        {submitted && (
          <Text style={styles.thanks}>
            Cảm ơn bạn đã góp ý! Đội ngũ biên tập Apex đã ghi nhận.
          </Text>
        )}
        <PrimaryButton
          label={sending ? 'Đang gửi...' : 'Gửi phản hồi'}
          disabled={sending || feedback.trim().length < 5}
          onPress={handleSendFeedback}
          style={{ marginTop: 12 }}
        />
      </View>
    </HeritageScreen>
  );
}

const styles = StyleSheet.create({
  sectionTitle: {
    fontFamily: SERIF_FONT,
    fontSize: 18,
    fontWeight: '700',
    color: colors.brand.deepGreen,
    marginBottom: 10,
  },
  faqList: {
    gap: 10,
  },
  faqCard: {
    backgroundColor: colors.surface.white,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    padding: 14,
  },
  faqHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  faqQ: {
    flex: 1,
    fontSize: 14,
    fontWeight: '700',
    color: colors.brand.deepGreen,
  },
  faqA: {
    fontSize: 13,
    lineHeight: 20,
    color: colors.text.secondary,
    marginTop: 6,
  },
  feedbackCard: {
    backgroundColor: colors.surface.white,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    padding: 14,
  },
  textarea: {
    minHeight: 92,
    textAlignVertical: 'top',
    backgroundColor: colors.surface.cream,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    padding: 12,
    fontSize: 14,
    color: colors.text.primary,
  },
  thanks: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.brand.jadeGreen,
    marginTop: 8,
  },
});
