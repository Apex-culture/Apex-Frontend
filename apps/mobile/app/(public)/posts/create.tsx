import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { colors, radii } from '@apex/shared';
import {
  HeritageMobileCanvas,
  PrimaryButton,
  SERIF_FONT,
  SOFT_SHADOW,
  SecondaryButton,
} from '@/components/ui';
import { useMobileStore } from '@/services/MobileStoreContext';
import { VillageService } from '@/services/api/village.service';
import { UserService } from '@/services/api/user.service';
import {
  PostService,
  REGION_LABELS,
  type CreatePostStatus,
  type PostRegionCode,
} from '@/services/api/post.service';
import { useAppTheme } from '@/theme/useAppTheme';

interface CraftVillageOption {
  id: string;
  name: string;
  province: string;
  region: PostRegionCode;
}

interface MediaDraftItem {
  localId: string;
  mediaType: 'IMAGE' | 'VIDEO';
  url: string;
  caption: string;
  uploading?: boolean;
  error?: string | null;
}

interface EvidenceDraftItem {
  localId: string;
  title: string;
  artisanInterviewed: string;
  sourceUrl: string;
  imageUrl: string;
  description: string;
  uploadingImage?: boolean;
}

const MAX_IMAGES = 10;
const MAX_VIDEOS = 1;
const MAX_EVIDENCES = 5;
const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
const MAX_VIDEO_BYTES = 50 * 1024 * 1024;

const ALLOWED_IMAGE_MIMES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const ALLOWED_VIDEO_MIMES = new Set([
  'video/mp4',
  'video/quicktime',
  'video/webm',
]);

const REGIONS: PostRegionCode[] = ['NORTH', 'CENTRAL', 'SOUTH'];

function isSafeHttpUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function inferMimeFromName(
  fileName: string,
  fallbackType?: string | null,
): string {
  if (fallbackType && (ALLOWED_IMAGE_MIMES.has(fallbackType) || ALLOWED_VIDEO_MIMES.has(fallbackType))) {
    return fallbackType;
  }
  const lower = fileName.toLowerCase();
  if (lower.endsWith('.png')) return 'image/png';
  if (lower.endsWith('.webp')) return 'image/webp';
  if (lower.endsWith('.mp4')) return 'video/mp4';
  if (lower.endsWith('.mov')) return 'video/quicktime';
  if (lower.endsWith('.webm')) return 'video/webm';
  return 'image/jpeg';
}

function notify(title: string, message: string) {
  if (Platform.OS !== 'web') {
    Alert.alert(title, message);
  }
}

export default function CreatePostScreen() {
  const router = useRouter();
  const { editId } = useLocalSearchParams<{ editId?: string }>();
  const isEditMode = Boolean(editId && editId.trim().length > 0);
  const theme = useAppTheme();
  const { isAuthenticated, user } = useMobileStore();

  const [editLoading, setEditLoading] = useState(isEditMode);
  const [editLoadError, setEditLoadError] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [villageMode, setVillageMode] = useState<'existing' | 'propose'>(
    'existing',
  );
  const [selectedVillageId, setSelectedVillageId] = useState<string>('');
  const [villageSearch, setVillageSearch] = useState('');
  const [proposedName, setProposedName] = useState('');
  const [proposedProvince, setProposedProvince] = useState('');
  const [proposedRegion, setProposedRegion] = useState<PostRegionCode | ''>('');

  const [villages, setVillages] = useState<CraftVillageOption[]>([]);
  const [villagesStatus, setVillagesStatus] = useState<
    'loading' | 'loaded' | 'empty' | 'error'
  >('loading');

  const [mediaItems, setMediaItems] = useState<MediaDraftItem[]>([]);
  const [mediaUrlInput, setMediaUrlInput] = useState('');
  const [evidences, setEvidences] = useState<EvidenceDraftItem[]>([]);

  const [formError, setFormError] = useState<string | null>(null);
  const [submittingStatus, setSubmittingStatus] =
    useState<CreatePostStatus | null>(null);

  const loadVillages = useCallback(async () => {
    setVillagesStatus('loading');
    try {
      const list = await VillageService.getCraftVillages();
      const mapped: CraftVillageOption[] = list
        .map((item) => {
          const row = item as Partial<CraftVillageOption>;
          if (!row.id || !row.name) return null;
          return {
            id: row.id,
            name: row.name,
            province: row.province ?? '',
            region:
              row.region === 'NORTH' ||
              row.region === 'CENTRAL' ||
              row.region === 'SOUTH'
                ? row.region
                : 'NORTH',
          };
        })
        .filter((v): v is CraftVillageOption => v !== null);

      setVillages(mapped);
      setVillagesStatus(mapped.length > 0 ? 'loaded' : 'empty');
      if (mapped.length > 0 && !selectedVillageId && !isEditMode) {
        setSelectedVillageId(mapped[0].id);
      }
    } catch {
      setVillagesStatus('error');
    }
  }, [selectedVillageId, isEditMode]);

  useEffect(() => {
    void loadVillages();
  }, [loadVillages]);

  useEffect(() => {
    if (!isEditMode || !editId || !isAuthenticated) {
      setEditLoading(false);
      return;
    }

    let active = true;
    (async () => {
      setEditLoading(true);
      setEditLoadError(null);
      try {
        const post = await UserService.getMyPostById(editId);
        if (!active) return;

        if (post.status === 'PRIVATE' && post.rejectionOrHideReason) {
          setEditLoadError(
            'Không thể chỉnh sửa bài viết đã bị gỡ do vi phạm.',
          );
          return;
        }

        setTitle(post.title);
        setContent(post.content ?? '');
        if (post.proposedVillageName) {
          setVillageMode('propose');
          setProposedName(post.proposedVillageName);
          setProposedProvince(post.proposedVillageProvince ?? '');
          setProposedRegion(post.proposedVillageRegion ?? '');
          setSelectedVillageId('');
        } else {
          setVillageMode('existing');
          setSelectedVillageId(post.villageId ?? post.village?.id ?? '');
        }

        setMediaItems(
          (post.media ?? []).map((m, idx) => ({
            localId: m.id || `existing-media-${idx}`,
            mediaType: m.mediaType === 'VIDEO' ? 'VIDEO' : 'IMAGE',
            url: m.url,
            caption: m.caption ?? '',
          })),
        );

        setEvidences(
          (post.evidences ?? []).map((ev, idx) => ({
            localId: ev.id || `existing-ev-${idx}`,
            title: ev.title,
            artisanInterviewed: ev.artisanInterviewed ?? '',
            sourceUrl: ev.sourceUrl ?? '',
            imageUrl: ev.imageUrl ?? '',
            description: ev.description ?? '',
          })),
        );
      } catch (err) {
        if (!active) return;
        setEditLoadError(
          err instanceof Error
            ? err.message
            : 'Không thể tải thông tin bài viết để chỉnh sửa.',
        );
      } finally {
        if (active) setEditLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [isEditMode, editId, isAuthenticated]);

  const filteredVillages = villages.filter((v) => {
    const q = villageSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      v.name.toLowerCase().includes(q) || v.province.toLowerCase().includes(q)
    );
  });

  const imageCount = mediaItems.filter((m) => m.mediaType === 'IMAGE').length;
  const videoCount = mediaItems.filter((m) => m.mediaType === 'VIDEO').length;

  const handlePickMedia = async () => {
    setFormError(null);
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      setFormError(
        'Vui lòng cấp quyền truy cập thư viện ảnh/video để tải tệp lên.',
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images', 'videos'],
      allowsMultipleSelection: false,
      quality: 0.85,
    });

    if (result.canceled || !result.assets?.[0]) return;

    const asset = result.assets[0];
    const fileName =
      asset.fileName ||
      asset.uri.split('/').pop()?.split('?')[0] ||
      `upload-${Date.now()}.${asset.type === 'video' ? 'mp4' : 'jpg'}`;
    const mimeType = inferMimeFromName(fileName, asset.mimeType);
    const isImage = ALLOWED_IMAGE_MIMES.has(mimeType);
    const isVideo = ALLOWED_VIDEO_MIMES.has(mimeType);

    if (!isImage && !isVideo) {
      setFormError(
        'Định dạng tệp không hợp lệ. Chỉ hỗ trợ JPG, PNG, WEBP hoặc MP4, MOV, WEBM.',
      );
      return;
    }

    if (isImage && imageCount >= MAX_IMAGES) {
      setFormError(`Mỗi bài viết tối đa ${MAX_IMAGES} ảnh.`);
      return;
    }

    if (isVideo && videoCount >= MAX_VIDEOS) {
      setFormError(`Mỗi bài viết tối đa ${MAX_VIDEOS} video.`);
      return;
    }

    if (isImage && asset.fileSize && asset.fileSize > MAX_IMAGE_BYTES) {
      setFormError('Ảnh tải lên tối đa 10 MB.');
      return;
    }

    if (isVideo && asset.fileSize && asset.fileSize > MAX_VIDEO_BYTES) {
      setFormError('Video tải lên tối đa 50 MB.');
      return;
    }

    const localId = `media-${Date.now()}`;
    setMediaItems((prev) => [
      ...prev,
      {
        localId,
        mediaType: isImage ? 'IMAGE' : 'VIDEO',
        url: '',
        caption: '',
        uploading: true,
        error: null,
      },
    ]);

    try {
      const webFile =
        Platform.OS === 'web'
          ? (asset as unknown as { file?: File }).file
          : undefined;

      const uploaded = await PostService.uploadMedia({
        uri: asset.uri,
        name: fileName,
        mimeType,
        webFile,
      });

      setMediaItems((prev) =>
        prev.map((m) =>
          m.localId === localId
            ? {
                ...m,
                mediaType: uploaded.mediaType,
                url: uploaded.url,
                uploading: false,
                error: null,
              }
            : m,
        ),
      );
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Tải ảnh/video thất bại. Vui lòng thử lại.';
      setMediaItems((prev) =>
        prev.map((m) =>
          m.localId === localId ? { ...m, uploading: false, error: msg } : m,
        ),
      );
    }
  };

  const handleAddMediaUrl = () => {
    const trimmed = mediaUrlInput.trim();
    if (!trimmed) return;
    if (!isSafeHttpUrl(trimmed)) {
      setFormError('Đường dẫn ảnh/video phải bắt đầu bằng http:// hoặc https://.');
      return;
    }
    const isVideo = /\.(mp4|mov|webm)(\?|$)/i.test(trimmed);
    if (isVideo && videoCount >= MAX_VIDEOS) {
      setFormError(`Mỗi bài viết tối đa ${MAX_VIDEOS} video.`);
      return;
    }
    if (!isVideo && imageCount >= MAX_IMAGES) {
      setFormError(`Mỗi bài viết tối đa ${MAX_IMAGES} ảnh.`);
      return;
    }

    setMediaItems((prev) => [
      ...prev,
      {
        localId: `url-${Date.now()}`,
        mediaType: isVideo ? 'VIDEO' : 'IMAGE',
        url: trimmed,
        caption: '',
      },
    ]);
    setMediaUrlInput('');
    setFormError(null);
  };

  const handleAddEvidence = () => {
    if (evidences.length >= MAX_EVIDENCES) return;
    setEvidences((prev) => [
      ...prev,
      {
        localId: `ev-${Date.now()}`,
        title: '',
        artisanInterviewed: '',
        sourceUrl: '',
        imageUrl: '',
        description: '',
      },
    ]);
  };

  const handleUpdateEvidence = (
    localId: string,
    patch: Partial<EvidenceDraftItem>,
  ) => {
    setEvidences((prev) =>
      prev.map((item) =>
        item.localId === localId ? { ...item, ...patch } : item,
      ),
    );
  };

  const handlePickEvidenceImage = async (localId: string) => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      setFormError('Vui lòng cấp quyền truy cập thư viện ảnh.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.85,
    });
    if (result.canceled || !result.assets?.[0]) return;

    const asset = result.assets[0];
    const fileName =
      asset.fileName ||
      asset.uri.split('/').pop()?.split('?')[0] ||
      `evidence-${Date.now()}.jpg`;
    const mimeType = inferMimeFromName(fileName, asset.mimeType);
    if (!ALLOWED_IMAGE_MIMES.has(mimeType)) {
      setFormError('Ảnh minh chứng chỉ hỗ trợ JPG, PNG hoặc WEBP.');
      return;
    }
    if (asset.fileSize && asset.fileSize > MAX_IMAGE_BYTES) {
      setFormError('Ảnh minh chứng tối đa 10 MB.');
      return;
    }

    handleUpdateEvidence(localId, { uploadingImage: true });
    try {
      const webFile =
        Platform.OS === 'web'
          ? (asset as unknown as { file?: File }).file
          : undefined;
      const uploaded = await PostService.uploadMedia({
        uri: asset.uri,
        name: fileName,
        mimeType,
        webFile,
      });
      handleUpdateEvidence(localId, {
        imageUrl: uploaded.url,
        uploadingImage: false,
      });
    } catch (err) {
      handleUpdateEvidence(localId, { uploadingImage: false });
      setFormError(
        err instanceof Error ? err.message : 'Không thể tải ảnh minh chứng.',
      );
    }
  };

  const handleSubmit = async (targetStatus: CreatePostStatus) => {
    const isPublish = targetStatus === 'PUBLISHED';
    const trimmedTitle = title.trim();
    const trimmedContent = content.trim();

    if (mediaItems.some((m) => m.uploading)) {
      setFormError('Vui lòng chờ tải ảnh/video hoàn tất trước khi gửi.');
      return;
    }

    if (trimmedTitle.length < (isPublish ? 5 : 1)) {
      setFormError(
        isPublish
          ? 'Tiêu đề bài viết phải từ 5 đến 200 ký tự.'
          : 'Vui lòng nhập tiêu đề trước khi lưu.',
      );
      return;
    }

    if (isPublish && trimmedContent.length < 20) {
      setFormError('Nội dung bài viết khi đăng phải có ít nhất 20 ký tự.');
      return;
    }

    if (villageMode === 'existing') {
      if (isPublish && !selectedVillageId) {
        setFormError('Vui lòng chọn làng nghề liên quan.');
        return;
      }
    } else {
      if (isPublish && !proposedName.trim()) {
        setFormError('Vui lòng nhập tên làng nghề đề xuất.');
        return;
      }
      if (proposedName.trim() && !proposedRegion) {
        setFormError('Vui lòng chọn vùng miền cho làng nghề đề xuất.');
        return;
      }
    }

    for (const ev of evidences) {
      if (ev.title.trim().length < 2) {
        setFormError(
          'Mỗi nguồn minh chứng cần có tiêu đề / tên nguồn (tối thiểu 2 ký tự).',
        );
        return;
      }
      if (ev.sourceUrl.trim() && !isSafeHttpUrl(ev.sourceUrl.trim())) {
        setFormError(
          'Link tài liệu tham khảo phải bắt đầu bằng http:// hoặc https://.',
        );
        return;
      }
    }

    const readyMedia = mediaItems
      .filter((m) => m.url && !m.error)
      .map((m, index) => ({
        mediaType: m.mediaType,
        url: m.url,
        ...(m.caption.trim() ? { caption: m.caption.trim() } : {}),
        sortOrder: index,
      }));

    const preparedEvidences = evidences.map((ev) => ({
      title: ev.title.trim(),
      ...(ev.sourceUrl.trim() ? { sourceUrl: ev.sourceUrl.trim() } : {}),
      ...(ev.imageUrl.trim() ? { imageUrl: ev.imageUrl.trim() } : {}),
      ...(ev.artisanInterviewed.trim()
        ? { artisanInterviewed: ev.artisanInterviewed.trim() }
        : {}),
      ...(ev.description.trim() ? { description: ev.description.trim() } : {}),
    }));

    setFormError(null);
    setSubmittingStatus(targetStatus);
    try {
      const payload = {
        status: targetStatus,
        title: trimmedTitle,
        content: trimmedContent || undefined,
        ...(villageMode === 'existing' && selectedVillageId
          ? {
              villageId: selectedVillageId,
              proposedVillageName: undefined,
            }
          : {}),
        ...(villageMode === 'propose' && proposedName.trim()
          ? {
              villageId: undefined,
              proposedVillageName: proposedName.trim(),
              ...(proposedProvince.trim()
                ? { proposedVillageProvince: proposedProvince.trim() }
                : {}),
              proposedVillageRegion: proposedRegion as PostRegionCode,
            }
          : {}),
        media: readyMedia,
        evidences: preparedEvidences,
      };

      if (isEditMode && editId) {
        await PostService.updatePost(editId, payload);
        const msg = isPublish
          ? 'Đã cập nhật bài viết thành công! Thay đổi đã hiển thị ngay trên bảng tin.'
          : 'Đã lưu thay đổi bài viết ở chế độ riêng tư.';
        notify('Thành công', msg);
        router.back();
      } else {
        await PostService.createPost(payload);
        const msg = isPublish
          ? 'Đã đăng bài viết thành công! Bài viết đang chờ Admin xác minh.'
          : 'Đã lưu bài viết ở chế độ riêng tư (Bản nháp).';
        notify('Thành công', msg);
        router.replace('/(tabs)/feed');
      }
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Không thể lưu bài viết. Vui lòng thử lại.';
      setFormError(msg);
      notify('Không thể lưu bài viết', msg);
    } finally {
      setSubmittingStatus(null);
    }
  };

  if (!isAuthenticated) {
    return (
      <HeritageMobileCanvas showTopClouds showBottomWaves>
        <SafeAreaView style={styles.safe}>
          <View style={styles.authGateCard}>
            <Ionicons
              name="lock-closed-outline"
              size={40}
              color={colors.brand.jadeGreen}
            />
            <Text style={styles.authGateTitle}>Yêu cầu đăng nhập</Text>
            <Text style={styles.authGateSub}>
              Chỉ thành viên hoặc nghệ nhân đã đăng nhập mới có thể tạo bài viết
              chia sẻ về làng nghề.
            </Text>
            <PrimaryButton
              label="Đăng nhập ngay"
              onPress={() => router.replace('/(auth)/login')}
            />
            <SecondaryButton
              label="Quay lại Bảng tin"
              onPress={() => router.back()}
            />
          </View>
        </SafeAreaView>
      </HeritageMobileCanvas>
    );
  }

  if (editLoading) {
    return (
      <HeritageMobileCanvas showTopClouds showBottomWaves>
        <SafeAreaView style={styles.safe}>
          <View style={styles.authGateCard}>
            <ActivityIndicator color={colors.brand.jadeGreen} />
            <Text style={styles.authGateSub}>
              Đang tải nội dung bài viết...
            </Text>
          </View>
        </SafeAreaView>
      </HeritageMobileCanvas>
    );
  }

  if (editLoadError) {
    return (
      <HeritageMobileCanvas showTopClouds showBottomWaves>
        <SafeAreaView style={styles.safe}>
          <View style={styles.authGateCard}>
            <Ionicons
              name="alert-circle-outline"
              size={40}
              color={colors.semantic.error}
            />
            <Text style={styles.authGateTitle}>Không thể chỉnh sửa</Text>
            <Text style={styles.authGateSub}>{editLoadError}</Text>
            <SecondaryButton
              label="Quay lại"
              onPress={() => router.back()}
            />
          </View>
        </SafeAreaView>
      </HeritageMobileCanvas>
    );
  }

  const inputStyle = [
    styles.input,
    {
      backgroundColor: theme.isDark ? theme.surfaceMuted : colors.surface.white,
      borderColor: theme.border,
      color: theme.textPrimary,
    },
  ];

  const isBusy = submittingStatus !== null;

  return (
    <HeritageMobileCanvas showTopClouds showBottomWaves>
      <SafeAreaView style={styles.safe}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.flex}
        >
          {/* Header */}
          <View style={styles.headerRow}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Quay lại"
              onPress={() => router.back()}
              style={[
                styles.iconBtn,
                SOFT_SHADOW,
                {
                  backgroundColor: theme.surfaceCard,
                  borderColor: theme.border,
                },
              ]}
            >
              <Ionicons
                name="chevron-back"
                size={20}
                color={theme.textPrimary}
              />
            </Pressable>
            <Text style={[styles.headerTitle, { color: theme.textPrimary }]}>
              {isEditMode ? 'Chỉnh sửa bài viết' : 'Tạo bài viết mới'}
            </Text>
            <View style={styles.headerSpacer} />
          </View>

          <ScrollView
            contentContainerStyle={styles.scroll}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {user.is_verified_artisan ? (
              <View style={styles.artisanBanner}>
                <Ionicons
                  name="shield-checkmark"
                  size={16}
                  color={colors.brand.jadeGreen}
                />
                <Text style={styles.artisanBannerText}>
                  Tài khoản Nghệ nhân xác thực — bài viết được ưu tiên kiểm
                  duyệt xác minh.
                </Text>
              </View>
            ) : null}

            {/* Title */}
            <View style={[styles.card, SOFT_SHADOW]}>
              <View style={styles.labelRow}>
                <Text style={styles.label}>Tiêu đề bài viết *</Text>
                <Text style={styles.counter}>{title.length}/200</Text>
              </View>
              <TextInput
                value={title}
                onChangeText={setTitle}
                placeholder="VD: Một buổi sáng chuốt gốm tại làng Thanh Hà"
                placeholderTextColor={colors.text.secondary}
                maxLength={200}
                style={inputStyle}
              />
            </View>

            {/* Craft Village Selection / Proposal */}
            <View style={[styles.card, SOFT_SHADOW]}>
              <Text style={styles.label}>Làng nghề liên quan *</Text>
              <View style={styles.segmentRow}>
                <Pressable
                  onPress={() => setVillageMode('existing')}
                  style={[
                    styles.segmentBtn,
                    villageMode === 'existing' && styles.segmentBtnActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.segmentText,
                      villageMode === 'existing' && styles.segmentTextActive,
                    ]}
                  >
                    Chọn làng có sẵn
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => setVillageMode('propose')}
                  style={[
                    styles.segmentBtn,
                    villageMode === 'propose' && styles.segmentBtnActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.segmentText,
                      villageMode === 'propose' && styles.segmentTextActive,
                    ]}
                  >
                    + Đề xuất làng mới
                  </Text>
                </Pressable>
              </View>

              {villageMode === 'existing' ? (
                <View style={styles.gap8}>
                  <TextInput
                    value={villageSearch}
                    onChangeText={setVillageSearch}
                    placeholder="Tìm tên làng nghề hoặc tỉnh/thành..."
                    placeholderTextColor={colors.text.secondary}
                    style={inputStyle}
                  />
                  {villagesStatus === 'loading' ? (
                    <View style={styles.inlineState}>
                      <ActivityIndicator color={colors.brand.jadeGreen} />
                      <Text style={styles.stateText}>
                        Đang tải danh sách làng nghề...
                      </Text>
                    </View>
                  ) : villagesStatus === 'error' ? (
                    <View style={styles.inlineState}>
                      <Text style={styles.errorInline}>
                        Không thể tải danh sách làng nghề.
                      </Text>
                      <Pressable onPress={loadVillages}>
                        <Text style={styles.retryLink}>Thử lại</Text>
                      </Pressable>
                    </View>
                  ) : filteredVillages.length === 0 ? (
                    <Text style={styles.stateText}>
                      Không tìm thấy làng nghề phù hợp. Bạn có thể chuyển sang
                      &quot;+ Đề xuất làng mới&quot;.
                    </Text>
                  ) : (
                    <View style={styles.chipWrap}>
                      {filteredVillages.map((v) => {
                        const active = selectedVillageId === v.id;
                        return (
                          <Pressable
                            key={v.id}
                            onPress={() => setSelectedVillageId(v.id)}
                            style={[
                              styles.villageChip,
                              active && styles.villageChipActive,
                            ]}
                          >
                            <Text
                              style={[
                                styles.villageChipText,
                                active && styles.villageChipTextActive,
                              ]}
                            >
                              {v.name} ({v.province})
                            </Text>
                          </Pressable>
                        );
                      })}
                    </View>
                  )}
                </View>
              ) : (
                <View style={styles.gap8}>
                  <TextInput
                    value={proposedName}
                    onChangeText={setProposedName}
                    placeholder="Tên làng nghề đề xuất *"
                    placeholderTextColor={colors.text.secondary}
                    maxLength={150}
                    style={inputStyle}
                  />
                  <TextInput
                    value={proposedProvince}
                    onChangeText={setProposedProvince}
                    placeholder="Tỉnh / Thành phố (tùy chọn)"
                    placeholderTextColor={colors.text.secondary}
                    maxLength={100}
                    style={inputStyle}
                  />
                  <Text style={styles.helperLabel}>Vùng miền *</Text>
                  <View style={styles.chipWrap}>
                    {REGIONS.map((region) => {
                      const active = proposedRegion === region;
                      return (
                        <Pressable
                          key={region}
                          onPress={() => setProposedRegion(region)}
                          style={[
                            styles.villageChip,
                            active && styles.villageChipActive,
                          ]}
                        >
                          <Text
                            style={[
                              styles.villageChipText,
                              active && styles.villageChipTextActive,
                            ]}
                          >
                            {REGION_LABELS[region]}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </View>
              )}
            </View>

            {/* Content */}
            <View style={[styles.card, SOFT_SHADOW]}>
              <View style={styles.labelRow}>
                <Text style={styles.label}>Nội dung chia sẻ *</Text>
                <Text style={styles.counter}>{content.length}/10000</Text>
              </View>
              <TextInput
                value={content}
                onChangeText={setContent}
                placeholder="Chia sẻ trải nghiệm thực tế, giờ mở cửa, hoạt động làm nghề và lời khuyên cho người muốn ghé thăm..."
                placeholderTextColor={colors.text.secondary}
                multiline
                maxLength={10000}
                style={[inputStyle, styles.textArea]}
              />
            </View>

            {/* Media Upload */}
            <View style={[styles.card, SOFT_SHADOW]}>
              <View style={styles.labelRow}>
                <Text style={styles.label}>Ảnh / Video</Text>
                <Text style={styles.counter}>
                  {imageCount}/{MAX_IMAGES} ảnh · {videoCount}/{MAX_VIDEOS} video
                </Text>
              </View>

              <Pressable
                onPress={handlePickMedia}
                style={styles.uploadDropzone}
              >
                <Ionicons
                  name="cloud-upload-outline"
                  size={24}
                  color={colors.brand.jadeGreen}
                />
                <Text style={styles.uploadText}>
                  Chọn ảnh (≤10MB) hoặc video (≤50MB) từ thiết bị
                </Text>
              </Pressable>

              <View style={styles.urlRow}>
                <TextInput
                  value={mediaUrlInput}
                  onChangeText={setMediaUrlInput}
                  placeholder="Hoặc dán link ảnh/video https://..."
                  placeholderTextColor={colors.text.secondary}
                  autoCapitalize="none"
                  style={[inputStyle, styles.flex]}
                />
                <Pressable
                  onPress={handleAddMediaUrl}
                  style={styles.addSmallBtn}
                >
                  <Text style={styles.addSmallBtnText}>Thêm</Text>
                </Pressable>
              </View>

              {mediaItems.length > 0 ? (
                <View style={styles.gap8}>
                  {mediaItems.map((item) => (
                    <View key={item.localId} style={styles.mediaRow}>
                      {item.mediaType === 'IMAGE' && item.url ? (
                        <Image
                          source={{ uri: item.url }}
                          style={styles.mediaThumb}
                        />
                      ) : (
                        <View style={styles.mediaThumbPlaceholder}>
                          <Ionicons
                            name={
                              item.mediaType === 'VIDEO'
                                ? 'videocam-outline'
                                : 'image-outline'
                            }
                            size={20}
                            color={colors.brand.jadeGreen}
                          />
                        </View>
                      )}
                      <View style={styles.flex}>
                        {item.uploading ? (
                          <View style={styles.inlineState}>
                            <ActivityIndicator
                              size="small"
                              color={colors.brand.jadeGreen}
                            />
                            <Text style={styles.stateText}>Đang tải lên...</Text>
                          </View>
                        ) : item.error ? (
                          <Text style={styles.errorInline}>{item.error}</Text>
                        ) : (
                          <TextInput
                            value={item.caption}
                            onChangeText={(txt) =>
                              setMediaItems((prev) =>
                                prev.map((m) =>
                                  m.localId === item.localId
                                    ? { ...m, caption: txt }
                                    : m,
                                ),
                              )
                            }
                            placeholder="Chú thích ảnh/video (tùy chọn)"
                            placeholderTextColor={colors.text.secondary}
                            style={styles.captionInput}
                          />
                        )}
                      </View>
                      <Pressable
                        onPress={() =>
                          setMediaItems((prev) =>
                            prev.filter((m) => m.localId !== item.localId),
                          )
                        }
                        hitSlop={8}
                      >
                        <Ionicons
                          name="close-circle"
                          size={22}
                          color={colors.semantic.error}
                        />
                      </Pressable>
                    </View>
                  ))}
                </View>
              ) : null}
            </View>

            {/* Reference Source / Real-life Proof */}
            <View style={[styles.card, styles.evidenceCard, SOFT_SHADOW]}>
              <View style={styles.labelRow}>
                <Text style={styles.label}>
                  Nguồn tham khảo / Minh chứng thực tế
                </Text>
                <Text style={styles.counter}>
                  {evidences.length}/{MAX_EVIDENCES}
                </Text>
              </View>
              <Text style={styles.helperText}>
                Đính kèm tên nghệ nhân phỏng vấn, ảnh chụp thực tế hoặc link tài
                liệu giúp Admin kiểm chứng độ chính xác nhanh hơn.
              </Text>

              {evidences.map((ev, idx) => (
                <View key={ev.localId} style={styles.evidenceBox}>
                  <View style={styles.labelRow}>
                    <Text style={styles.evidenceIndex}>
                      Minh chứng #{idx + 1}
                    </Text>
                    <Pressable
                      onPress={() =>
                        setEvidences((prev) =>
                          prev.filter((x) => x.localId !== ev.localId),
                        )
                      }
                    >
                      <Text style={styles.removeText}>Xóa</Text>
                    </Pressable>
                  </View>
                  <TextInput
                    value={ev.title}
                    onChangeText={(v) =>
                      handleUpdateEvidence(ev.localId, { title: v })
                    }
                    placeholder="Tên nguồn / tiêu đề minh chứng *"
                    placeholderTextColor={colors.text.secondary}
                    style={inputStyle}
                  />
                  <TextInput
                    value={ev.artisanInterviewed}
                    onChangeText={(v) =>
                      handleUpdateEvidence(ev.localId, {
                        artisanInterviewed: v,
                      })
                    }
                    placeholder="Tên nghệ nhân phỏng vấn (tùy chọn)"
                    placeholderTextColor={colors.text.secondary}
                    style={inputStyle}
                  />
                  <TextInput
                    value={ev.sourceUrl}
                    onChangeText={(v) =>
                      handleUpdateEvidence(ev.localId, { sourceUrl: v })
                    }
                    placeholder="Link tài liệu tham khảo https://... (tùy chọn)"
                    placeholderTextColor={colors.text.secondary}
                    autoCapitalize="none"
                    style={inputStyle}
                  />
                  <View style={styles.urlRow}>
                    <Pressable
                      onPress={() => handlePickEvidenceImage(ev.localId)}
                      style={styles.evidenceUploadBtn}
                    >
                      {ev.uploadingImage ? (
                        <ActivityIndicator
                          size="small"
                          color={colors.brand.jadeGreen}
                        />
                      ) : (
                        <Ionicons
                          name="camera-outline"
                          size={16}
                          color={colors.brand.jadeGreen}
                        />
                      )}
                      <Text style={styles.evidenceUploadText}>
                        {ev.imageUrl
                          ? 'Đã tải ảnh minh chứng'
                          : 'Tải ảnh chụp thực tế'}
                      </Text>
                    </Pressable>
                    {ev.imageUrl ? (
                      <Image
                        source={{ uri: ev.imageUrl }}
                        style={styles.evidenceThumb}
                      />
                    ) : null}
                  </View>
                  <TextInput
                    value={ev.description}
                    onChangeText={(v) =>
                      handleUpdateEvidence(ev.localId, { description: v })
                    }
                    placeholder="Ghi chú ngắn (tùy chọn)"
                    placeholderTextColor={colors.text.secondary}
                    style={inputStyle}
                  />
                </View>
              ))}

              <Pressable
                disabled={evidences.length >= MAX_EVIDENCES}
                onPress={handleAddEvidence}
                style={[
                  styles.addEvidenceBtn,
                  evidences.length >= MAX_EVIDENCES && styles.disabledBtn,
                ]}
              >
                <Ionicons
                  name="add-circle-outline"
                  size={18}
                  color={colors.brand.jadeGreen}
                />
                <Text style={styles.addEvidenceText}>
                  Thêm nguồn minh chứng
                </Text>
              </Pressable>
            </View>

            {formError ? (
              <View style={styles.errorBanner}>
                <Ionicons
                  name="alert-circle-outline"
                  size={18}
                  color={colors.semantic.error}
                />
                <Text style={styles.errorBannerText}>{formError}</Text>
              </View>
            ) : null}
          </ScrollView>

          {/* Sticky Bottom Actions */}
          <View style={styles.footerBar}>
            <SecondaryButton
              label={
                submittingStatus === 'PRIVATE' ? 'Đang lưu...' : 'Lưu riêng tư'
              }
              onPress={() => {
                if (!isBusy) void handleSubmit('PRIVATE');
              }}
              style={
                isBusy ? { flex: 1, opacity: 0.5 } : styles.flex
              }
            />
            <PrimaryButton
              label={
                submittingStatus === 'PUBLISHED'
                  ? 'Đang lưu...'
                  : isEditMode
                  ? 'Lưu thay đổi'
                  : 'Đăng bài'
              }
              onPress={() => handleSubmit('PUBLISHED')}
              disabled={isBusy}
              style={styles.flex}
            />
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </HeritageMobileCanvas>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, zIndex: 2 },
  flex: { flex: 1 },
  gap8: { gap: 8 },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 8,
  },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerSpacer: { width: 38, height: 38 },
  headerTitle: {
    fontSize: 19,
    fontWeight: '700',
    fontFamily: SERIF_FONT,
  },
  scroll: {
    paddingHorizontal: 16,
    paddingBottom: 110,
    gap: 12,
  },
  artisanBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#F6EBC9',
    borderColor: colors.brand.gold,
    borderWidth: 1,
    borderRadius: radii.lg,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  artisanBannerText: {
    flex: 1,
    fontSize: 12.5,
    color: colors.brand.deepGreen,
    fontWeight: '600',
  },
  card: {
    backgroundColor: colors.surface.white,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    padding: 14,
    gap: 10,
  },
  evidenceCard: {
    borderColor: colors.brand.gold,
    backgroundColor: '#FCF8EC',
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  label: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.brand.deepGreen,
  },
  helperLabel: {
    fontSize: 12.5,
    fontWeight: '600',
    color: colors.text.secondary,
  },
  helperText: {
    fontSize: 12.5,
    color: colors.text.secondary,
    lineHeight: 18,
  },
  counter: {
    fontSize: 11.5,
    color: colors.text.secondary,
  },
  input: {
    borderWidth: 1,
    borderRadius: radii.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
  },
  textArea: {
    minHeight: 120,
    textAlignVertical: 'top',
  },
  segmentRow: {
    flexDirection: 'row',
    gap: 8,
  },
  segmentBtn: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    alignItems: 'center',
    backgroundColor: colors.surface.cream,
  },
  segmentBtnActive: {
    backgroundColor: colors.brand.jadeGreen,
    borderColor: colors.brand.jadeGreen,
  },
  segmentText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.brand.deepGreen,
  },
  segmentTextActive: {
    color: colors.surface.white,
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  villageChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    backgroundColor: colors.surface.cream,
  },
  villageChipActive: {
    backgroundColor: '#E6F4EF',
    borderColor: colors.brand.jadeGreen,
  },
  villageChipText: {
    fontSize: 12.5,
    color: colors.text.primary,
  },
  villageChipTextActive: {
    fontWeight: '700',
    color: colors.brand.jadeGreen,
  },
  inlineState: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  stateText: {
    fontSize: 12.5,
    color: colors.text.secondary,
  },
  errorInline: {
    fontSize: 12.5,
    color: colors.semantic.error,
  },
  retryLink: {
    fontSize: 12.5,
    color: colors.brand.jadeGreen,
    fontWeight: '700',
  },
  uploadDropzone: {
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.brand.jadeGreen,
    backgroundColor: '#F3FAF7',
    borderRadius: radii.md,
    paddingVertical: 16,
    paddingHorizontal: 12,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  uploadText: {
    fontSize: 13,
    color: colors.brand.deepGreen,
    fontWeight: '600',
    textAlign: 'center',
  },
  urlRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  addSmallBtn: {
    backgroundColor: colors.brand.jadeGreen,
    borderRadius: radii.md,
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  addSmallBtnText: {
    color: colors.surface.white,
    fontSize: 13,
    fontWeight: '700',
  },
  mediaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.surface.cream,
    padding: 8,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border.subtle,
  },
  mediaThumb: {
    width: 48,
    height: 48,
    borderRadius: radii.sm,
    backgroundColor: colors.surface.parchment,
  },
  mediaThumbPlaceholder: {
    width: 48,
    height: 48,
    borderRadius: radii.sm,
    backgroundColor: '#E6F4EF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  captionInput: {
    fontSize: 13,
    color: colors.text.primary,
    paddingVertical: 4,
  },
  evidenceBox: {
    gap: 8,
    padding: 10,
    borderRadius: radii.md,
    backgroundColor: colors.surface.white,
    borderWidth: 1,
    borderColor: colors.border.subtle,
  },
  evidenceIndex: {
    fontSize: 12.5,
    fontWeight: '700',
    color: colors.brand.deepGreen,
  },
  removeText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: colors.semantic.error,
  },
  evidenceUploadBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: colors.brand.jadeGreen,
    borderRadius: radii.md,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#F3FAF7',
  },
  evidenceUploadText: {
    fontSize: 12.5,
    color: colors.brand.jadeGreen,
    fontWeight: '600',
  },
  evidenceThumb: {
    width: 36,
    height: 36,
    borderRadius: radii.sm,
  },
  addEvidenceBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: colors.brand.jadeGreen,
    borderRadius: radii.pill,
    paddingVertical: 10,
    backgroundColor: colors.surface.white,
  },
  addEvidenceText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.brand.jadeGreen,
  },
  disabledBtn: { opacity: 0.45 },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    borderRadius: radii.md,
    backgroundColor: '#FDECEC',
    borderWidth: 1,
    borderColor: colors.semantic.error,
  },
  errorBannerText: {
    flex: 1,
    fontSize: 12.5,
    color: colors.semantic.error,
    fontWeight: '600',
  },
  footerBar: {
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: Platform.OS === 'ios' ? 24 : 14,
    backgroundColor: colors.surface.cream,
    borderTopWidth: 1,
    borderTopColor: colors.border.subtle,
  },
  authGateCard: {
    margin: 24,
    padding: 24,
    borderRadius: radii.lg,
    backgroundColor: colors.surface.white,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    alignItems: 'center',
    gap: 12,
  },
  authGateTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.brand.deepGreen,
    fontFamily: SERIF_FONT,
  },
  authGateSub: {
    fontSize: 14,
    color: colors.text.secondary,
    textAlign: 'center',
    lineHeight: 20,
  },
});
