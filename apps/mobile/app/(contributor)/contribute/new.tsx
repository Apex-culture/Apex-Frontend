import React, { useState } from 'react';
import {
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, radii, type ContributionType } from '@apex/shared';
import { FilterChip, PrimaryButton } from '@/components/ui/Primitives';
import { useMobileStore } from '@/services/MobileStoreContext';

const TYPES: Array<{ key: ContributionType; label: string }> = [
  { key: 'video', label: 'Video' },
  { key: 'photo', label: 'Ảnh tư liệu' },
  { key: 'interview', label: 'Phỏng vấn' },
];

export default function NewContributionScreen() {
  const router = useRouter();
  const { villages, user, submitContribution } = useMobileStore();
  const [type, setType] = useState<ContributionType>('video');
  const [villageId, setVillageId] = useState(villages[0]?.id ?? 'v-thanh-ha');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [attribution, setAttribution] = useState(user.name);
  const [consentVerified, setConsentVerified] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async () => {
    if (submitting) return;
    if (!title.trim() || !description.trim()) {
      setError('Vui lòng nhập đầy đủ tiêu đề và mô tả câu chuyện.');
      return;
    }
    if (!consentVerified) {
      setError(
        'Bắt buộc tích chọn "Xác nhận quyền sử dụng (consent)" để đảm bảo đạo đức số hóa di sản.'
      );
      return;
    }
    const village = villages.find((v) => v.id === villageId) ?? villages[0];
    if (!village) {
      setError('Chưa có dữ liệu làng nghề từ máy chủ.');
      return;
    }
    setError('');
    setSubmitting(true);
    const res = await submitContribution({
      title: title.trim(),
      description: description.trim(),
      village_id: village.id,
      village_name: village.name,
      type,
      media_url: village.hero_image,
      attribution_name: attribution.trim() || user.name,
      contributor_role: 'Cộng tác viên',
      source_note: 'Gửi trực tiếp từ Mobile App Apex.',
      consent_verified: true,
    });
    setSubmitting(false);
    if (!res.ok) {
      setError(res.errorMessage || 'Không thể gửi đóng góp.');
      return;
    }
    router.replace('/contribute');
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.topBar}>
          <Pressable onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={22} color={colors.brand.deepGreen} />
          </Pressable>
          <Text style={styles.title}>Đóng góp câu chuyện</Text>
          <View style={{ width: 22 }} />
        </View>

        <View style={styles.card}>
          <Text style={styles.label}>1. Chọn loại tư liệu</Text>
          <View style={styles.rowWrap}>
            {TYPES.map((t) => (
              <FilterChip
                key={t.key}
                label={t.label}
                active={type === t.key}
                onPress={() => setType(t.key)}
              />
            ))}
          </View>

          <Text style={styles.label}>2. Chọn làng nghề</Text>
          <View style={styles.rowWrap}>
            {villages.slice(0, 4).map((v) => (
              <FilterChip
                key={v.id}
                label={v.name.replace('Làng ', '')}
                active={villageId === v.id}
                onPress={() => setVillageId(v.id)}
              />
            ))}
          </View>

          <Text style={styles.label}>3. Tiêu đề tư liệu *</Text>
          <TextInput
            value={title}
            onChangeText={(v) => {
              setTitle(v);
              setError('');
            }}
            placeholder="Ví dụ: Video nghệ nhân luyện đất sét sông Thu Bồn"
            style={styles.input}
          />

          <Text style={styles.label}>4. Mô tả nội dung & Nguồn gốc *</Text>
          <TextInput
            value={description}
            onChangeText={(v) => {
              setDescription(v);
              setError('');
            }}
            multiline
            numberOfLines={3}
            placeholder="Kể lại câu chuyện, công đoạn hoặc bối cảnh ghi hình..."
            style={[styles.input, { minHeight: 86, textAlignVertical: 'top' }]}
          />

          <Text style={styles.label}>5. Tên chủ thể / Người ghi công *</Text>
          <TextInput
            value={attribution}
            onChangeText={setAttribution}
            placeholder="Họ tên nghệ nhân hoặc cộng tác viên"
            style={styles.input}
          />

          <View style={styles.consentBox}>
            <View style={{ flex: 1 }}>
              <Text style={styles.consentTitle}>
                Xác nhận quyền sử dụng (consent_verified) *
              </Text>
              <Text style={styles.consentSub}>
                Tôi xác nhận nghệ nhân/chủ thể di sản đã đồng ý cho phép lưu giữ và xuất bản phi thương mại trên Apex.
              </Text>
            </View>
            <Switch
              value={consentVerified}
              onValueChange={(v) => {
                setConsentVerified(v);
                setError('');
              }}
              trackColor={{
                false: colors.border.subtle,
                true: colors.brand.jadeGreen,
              }}
              thumbColor={colors.surface.white}
            />
          </View>

          {error ? <Text style={styles.errorText}>{error}</Text> : null}

          <PrimaryButton
            label="Gửi bài chờ Admin kiểm duyệt"
            iconRight="send"
            onPress={handleSubmit}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surface.cream },
  scroll: {
    maxWidth: 430,
    width: '100%',
    alignSelf: 'center',
    padding: 18,
    gap: 14,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    fontSize: 19,
    fontWeight: '700',
    color: colors.brand.deepGreen,
    fontFamily: 'Georgia',
  },
  card: {
    backgroundColor: colors.surface.white,
    borderRadius: radii.xl,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    padding: 16,
    gap: 10,
  },
  label: {
    fontSize: 12.5,
    fontWeight: '700',
    color: colors.brand.deepGreen,
    marginTop: 4,
  },
  rowWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  input: {
    backgroundColor: colors.surface.cream,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    borderRadius: radii.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
  },
  consentBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.brand.goldSoft,
    borderWidth: 1,
    borderColor: colors.brand.gold,
    borderRadius: radii.md,
    padding: 12,
    marginTop: 4,
  },
  consentTitle: {
    fontSize: 12.5,
    fontWeight: '700',
    color: colors.brand.deepGreen,
  },
  consentSub: { fontSize: 11.5, color: colors.text.secondary, marginTop: 2 },
  errorText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: colors.semantic.error,
  },
});
