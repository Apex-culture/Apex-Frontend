import React, { useRef, useState } from 'react';
import {
  Image,
  Platform,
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
import {
  ApexHeader,
  ApexIcon,
  FilterChip,
  PrimaryButton,
  SERIF_FONT,
  SOFT_SHADOW,
  TactilePressable,
  useResponsive,
} from '@/components/ui';
import { useMobileStore } from '@/services/MobileStoreContext';

const TYPES: Array<{ key: ContributionType; label: string }> = [
  { key: 'video', label: 'Video' },
  { key: 'photo', label: 'Ảnh tư liệu' },
  { key: 'interview', label: 'Phỏng vấn' },
];

interface AttachedMedia {
  id: string;
  name: string;
  kind: 'image' | 'video' | 'document';
  sizeLabel: string;
  uri: string;
}

function formatBytes(bytes: number): string {
  if (!bytes) return '0 KB';
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function capitalizeFirst(str: string): string {
  if (!str) return str;
  return str.charAt(0).toUpperCase() + str.slice(1);
}

export default function NewContributionScreen() {
  const router = useRouter();
  const { villages, user, submitContribution } = useMobileStore();
  const { screenPadding, maxContentWidth } = useResponsive();
  const [type, setType] = useState<ContributionType>('video');
  const [villageId, setVillageId] = useState(villages[0]?.id ?? 'v-thanh-ha');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [attribution, setAttribution] = useState(user.name);
  const [attachments, setAttachments] = useState<AttachedMedia[]>([]);
  const [mediaUrlInput, setMediaUrlInput] = useState('');
  const [consentVerified, setConsentVerified] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handlePickFilesWeb = () => {
    if (Platform.OS === 'web' && fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleWebFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    const mapped: AttachedMedia[] = files.map((file, idx) => {
      const kind: AttachedMedia['kind'] = file.type.startsWith('image/')
        ? 'image'
        : file.type.startsWith('video/')
        ? 'video'
        : 'document';
      return {
        id: `${Date.now()}-${idx}`,
        name: file.name,
        kind,
        sizeLabel: formatBytes(file.size),
        uri: URL.createObjectURL(file),
      };
    });
    setAttachments((prev) => [...prev, ...mapped]);
    setError('');
    e.target.value = '';
  };

  const handleAddUrlAttachment = () => {
    const trimmed = mediaUrlInput.trim();
    if (!trimmed) return;
    const lower = trimmed.toLowerCase();
    const kind: AttachedMedia['kind'] =
      /\.(mp4|mov|webm|m4v)(\?|$)/.test(lower) || lower.includes('youtube') || lower.includes('youtu.be')
        ? 'video'
        : /\.(jpg|jpeg|png|webp|gif)(\?|$)/.test(lower)
        ? 'image'
        : 'document';
    setAttachments((prev) => [
      ...prev,
      {
        id: `url-${Date.now()}`,
        name: trimmed.split('/').pop()?.split('?')[0] || trimmed,
        kind,
        sizeLabel: 'Liên kết ngoài',
        uri: trimmed,
      },
    ]);
    setMediaUrlInput('');
    setError('');
  };

  const handleRemoveAttachment = (id: string) => {
    setAttachments((prev) => prev.filter((item) => item.id !== id));
  };

  const handleSubmit = () => {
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
    const primaryMedia =
      attachments.find((a) => a.kind === 'image')?.uri ??
      attachments[0]?.uri ??
      village.hero_image;
    const fileSummary =
      attachments.length > 0
        ? ` (${attachments.map((a) => a.name).join(', ')})`
        : '';

    submitContribution({
      title: title.trim(),
      description: description.trim(),
      village_id: village.id,
      village_name: village.name,
      type,
      media_url: primaryMedia,
      attribution_name: attribution.trim() || user.name,
      contributor_role: 'Cộng tác viên',
      source_note: `Gửi trực tiếp từ Mobile App Apex${fileSummary}.`,
      consent_verified: true,
    });
    router.replace('/contribute');
  };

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
          title="Đóng góp câu chuyện"
          onBack={() => {
            if (router.canGoBack()) {
              router.back();
            } else {
              router.replace('/contribute');
            }
          }}
        />

        <View style={[styles.card, SOFT_SHADOW]}>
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
                label={capitalizeFirst(v.name.replace(/^Làng\s+/i, ''))}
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
            placeholderTextColor={colors.text.secondary}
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
            placeholderTextColor={colors.text.secondary}
            style={[styles.input, { minHeight: 86, textAlignVertical: 'top' }]}
          />

          <Text style={styles.label}>5. Đính kèm ảnh, video hoặc tài liệu</Text>
          {Platform.OS === 'web' && (
            <>
              <input
                ref={fileInputRef as any}
                type="file"
                accept="image/*,video/*,.pdf,.doc,.docx,.txt"
                multiple
                onChange={handleWebFileChange as any}
                style={{ display: 'none' }}
              />
              <TactilePressable
                onPress={handlePickFilesWeb}
                scaleTo={0.98}
                style={styles.uploadDropzone}
              >
                <View style={styles.uploadIconCircle}>
                  <ApexIcon
                    name="camera"
                    size={22}
                    variant="filled"
                    color={colors.brand.jadeGreen}
                  />
                </View>
                <Text style={styles.uploadTitle}>
                  Chọn ảnh, video hoặc tài liệu từ máy
                </Text>
                <Text style={styles.uploadHint}>
                  Hỗ trợ JPG, PNG, MP4, MOV, PDF, DOCX (có thể chọn nhiều tệp)
                </Text>
              </TactilePressable>
            </>
          )}

          <View style={styles.urlRow}>
            <TextInput
              value={mediaUrlInput}
              onChangeText={setMediaUrlInput}
              placeholder="Hoặc dán link ảnh / video / tài liệu (Drive, YouTube...)"
              placeholderTextColor={colors.text.secondary}
              style={[styles.input, { flex: 1 }]}
            />
            <TactilePressable
              onPress={handleAddUrlAttachment}
              scaleTo={0.95}
              style={styles.addUrlBtn}
            >
              <Ionicons name="add" size={20} color={colors.text.onPrimary} />
            </TactilePressable>
          </View>

          {attachments.length > 0 && (
            <View style={styles.attachmentList}>
              {attachments.map((item) => (
                <View key={item.id} style={styles.attachmentItem}>
                  {item.kind === 'image' ? (
                    <Image
                      source={{ uri: item.uri }}
                      style={styles.attachmentThumb}
                    />
                  ) : (
                    <View style={styles.attachmentIconBox}>
                      <Ionicons
                        name={
                          item.kind === 'video'
                            ? 'videocam-outline'
                            : 'document-text-outline'
                        }
                        size={20}
                        color={colors.brand.jadeGreen}
                      />
                    </View>
                  )}
                  <View style={{ flex: 1 }}>
                    <Text numberOfLines={1} style={styles.attachmentName}>
                      {item.name}
                    </Text>
                    <Text style={styles.attachmentMeta}>
                      {item.kind === 'image'
                        ? 'Hình ảnh'
                        : item.kind === 'video'
                        ? 'Video'
                        : 'Tài liệu'}{' '}
                      · {item.sizeLabel}
                    </Text>
                  </View>
                  <TactilePressable
                    onPress={() => handleRemoveAttachment(item.id)}
                    hitSlop={8}
                    scaleTo={0.88}
                  >
                    <Ionicons
                      name="close-circle"
                      size={20}
                      color={colors.text.secondary}
                    />
                  </TactilePressable>
                </View>
              ))}
            </View>
          )}

          <Text style={styles.label}>6. Tên chủ thể / Người ghi công *</Text>
          <TextInput
            value={attribution}
            onChangeText={setAttribution}
            placeholder="Họ tên nghệ nhân hoặc cộng tác viên"
            placeholderTextColor={colors.text.secondary}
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
    paddingTop: 10,
    paddingBottom: 32,
    gap: 14,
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
    color: colors.text.primary,
  },
  uploadDropzone: {
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.brand.jadeGreen,
    backgroundColor: colors.surface.jadeTint,
    borderRadius: radii.lg,
    paddingVertical: 16,
    paddingHorizontal: 14,
    alignItems: 'center',
    gap: 6,
  },
  uploadIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.surface.white,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  uploadTitle: {
    fontSize: 13.5,
    fontWeight: '700',
    color: colors.brand.deepGreen,
    textAlign: 'center',
    fontFamily: SERIF_FONT,
  },
  uploadHint: {
    fontSize: 11.5,
    color: colors.text.secondary,
    textAlign: 'center',
  },
  urlRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  addUrlBtn: {
    width: 42,
    height: 42,
    borderRadius: radii.md,
    backgroundColor: colors.brand.jadeGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  attachmentList: {
    gap: 8,
    marginTop: 2,
  },
  attachmentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.surface.cream,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    borderRadius: radii.md,
    padding: 8,
  },
  attachmentThumb: {
    width: 42,
    height: 42,
    borderRadius: radii.sm,
    backgroundColor: colors.surface.parchment,
  },
  attachmentIconBox: {
    width: 42,
    height: 42,
    borderRadius: radii.sm,
    backgroundColor: colors.surface.jadeTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  attachmentName: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.brand.deepGreen,
  },
  attachmentMeta: {
    fontSize: 11.5,
    color: colors.text.secondary,
    marginTop: 1,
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
