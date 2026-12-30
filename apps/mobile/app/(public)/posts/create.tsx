import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type NativeSyntheticEvent,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { colors, radii } from '@apex/shared';
import {
  ImageLightbox,
  PrimaryButton,
  RichPostText,
  SERIF_FONT,
  SOFT_SHADOW,
  SecondaryButton,
  WebRichTextEditor,
  type WebRichTextEditorHandle,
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

const QUICK_EMOJIS = [
  '😊',
  '😍',
  '🏺',
  '🧵',
  '🪵',
  '🎨',
  '📸',
  '✨',
  '❤️',
  '👍',
  '🔥',
  '🌿',
  '🇻🇳',
  '📍',
  '🙏',
  '🎉',
];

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
  if (
    fallbackType &&
    (ALLOWED_IMAGE_MIMES.has(fallbackType) ||
      ALLOWED_VIDEO_MIMES.has(fallbackType))
  ) {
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
  const { editId, villageId: preselectedVillageId } = useLocalSearchParams<{
    editId?: string;
    villageId?: string;
  }>();
  const isEditMode = Boolean(editId && editId.trim().length > 0);
  const theme = useAppTheme();
  const { isAuthenticated, user } = useMobileStore();

  const [editLoading, setEditLoading] = useState(isEditMode);
  const [editLoadError, setEditLoadError] = useState<string | null>(null);

  const [status, setStatus] = useState<CreatePostStatus>('PUBLISHED');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [selection, setSelection] = useState<{ start: number; end: number }>({
    start: 0,
    end: 0,
  });
  const contentInputRef = useRef<React.ComponentRef<typeof TextInput> | null>(
    null,
  );
  const webEditorRef = useRef<WebRichTextEditorHandle | null>(null);

  // Visibility picker modal
  const [visibilityModalOpen, setVisibilityModalOpen] = useState(false);

  // Village selection / proposal modal
  const [villageModalOpen, setVillageModalOpen] = useState(false);
  const [villageMode, setVillageMode] = useState<'existing' | 'propose'>(
    'existing',
  );
  const [selectedVillageId, setSelectedVillageId] = useState<string>(
    !isEditMode && preselectedVillageId ? preselectedVillageId : '',
  );
  const [villageSearch, setVillageSearch] = useState('');
  const [proposedName, setProposedName] = useState('');
  const [proposedProvince, setProposedProvince] = useState('');
  const [proposedRegion, setProposedRegion] = useState<PostRegionCode | ''>('');
  const [villages, setVillages] = useState<CraftVillageOption[]>([]);
  const [villagesStatus, setVillagesStatus] = useState<
    'loading' | 'loaded' | 'empty' | 'error'
  >('loading');

  // Evidence modal
  const [evidenceModalOpen, setEvidenceModalOpen] = useState(false);
  const [evidences, setEvidences] = useState<EvidenceDraftItem[]>([]);

  // Media, URL bar, Emoji bar, Lightbox
  const [mediaItems, setMediaItems] = useState<MediaDraftItem[]>([]);
  const [showUrlBar, setShowUrlBar] = useState(false);
  const [mediaUrlInput, setMediaUrlInput] = useState('');
  const [showEmojiBar, setShowEmojiBar] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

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
    } catch {
      setVillagesStatus('error');
    }
  }, []);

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

        setStatus(post.status);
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

  const uploadSingleAsset = useCallback(
    async (asset: {
      uri: string;
      fileName: string;
      mimeType: string;
      fileSize?: number;
      webFile?: Blob | File;
    }) => {
      const isImage = ALLOWED_IMAGE_MIMES.has(asset.mimeType);
      const isVideo = ALLOWED_VIDEO_MIMES.has(asset.mimeType);

      if (!isImage && !isVideo) {
        setFormError(
          'Định dạng tệp không hợp lệ. Chỉ hỗ trợ JPG, PNG, WEBP hoặc MP4, MOV, WEBM.',
        );
        return;
      }

      if (isImage && asset.fileSize && asset.fileSize > MAX_IMAGE_BYTES) {
        setFormError(`Ảnh "${asset.fileName}" vượt quá 10 MB.`);
        return;
      }

      if (isVideo && asset.fileSize && asset.fileSize > MAX_VIDEO_BYTES) {
        setFormError(`Video "${asset.fileName}" vượt quá 50 MB.`);
        return;
      }

      const localId = `media-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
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
        const uploaded = await PostService.uploadMedia({
          uri: asset.uri,
          name: asset.fileName,
          mimeType: asset.mimeType,
          webFile: asset.webFile,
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
    },
    [],
  );

  const imageCount = mediaItems.filter((m) => m.mediaType === 'IMAGE').length;
  const videoCount = mediaItems.filter((m) => m.mediaType === 'VIDEO').length;

  // Web clipboard image paste handler
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const handlePaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      const imageFiles: File[] = [];
      for (let i = 0; i < items.length; i += 1) {
        const item = items[i];
        if (item.kind === 'file' && item.type.startsWith('image/')) {
          const file = item.getAsFile();
          if (file) imageFiles.push(file);
        }
      }
      if (imageFiles.length === 0) return;

      e.preventDefault();
      setFormError(null);
      const remaining = Math.max(0, MAX_IMAGES - imageCount);
      if (remaining === 0) {
        setFormError(`Mỗi bài viết tối đa ${MAX_IMAGES} ảnh.`);
        return;
      }

      imageFiles.slice(0, remaining).forEach((file, idx) => {
        const mimeType = inferMimeFromName(file.name, file.type);
        const ext =
          mimeType === 'image/png'
            ? 'png'
            : mimeType === 'image/webp'
            ? 'webp'
            : 'jpg';
        const fileName =
          file.name && file.name !== 'image.png'
            ? file.name
            : `pasted-${Date.now()}-${idx}.${ext}`;
        void uploadSingleAsset({
          uri: URL.createObjectURL(file),
          fileName,
          mimeType,
          fileSize: file.size,
          webFile: file,
        });
      });
    };

    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, [imageCount, uploadSingleAsset]);

  // Apply inline **bold** or *italic* wrapping around current selection
  const applyFormat = useCallback(
    (marker: '**' | '*') => {
      if (Platform.OS === 'web' && webEditorRef.current) {
        if (marker === '**') {
          webEditorRef.current.toggleBold();
        } else {
          webEditorRef.current.toggleItalic();
        }
        return;
      }
      const start = Math.max(0, Math.min(selection.start, content.length));
      const end = Math.max(start, Math.min(selection.end, content.length));
      const selected = content.slice(start, end);
      const placeholder = marker === '**' ? 'in đậm' : 'in nghiêng';
      const inner = selected || placeholder;
      const wrapped = `${marker}${inner}${marker}`;
      const nextContent =
        content.slice(0, start) + wrapped + content.slice(end);
      setContent(nextContent);
      const nextStart = start + marker.length;
      const nextEnd = nextStart + inner.length;
      setSelection({ start: nextStart, end: nextEnd });
      requestAnimationFrame(() => {
        contentInputRef.current?.focus();
      });
    },
    [content, selection],
  );

  const insertEmoji = useCallback(
    (emoji: string) => {
      if (Platform.OS === 'web' && webEditorRef.current) {
        webEditorRef.current.insertText(emoji);
        return;
      }
      const start = Math.max(0, Math.min(selection.start, content.length));
      const end = Math.max(start, Math.min(selection.end, content.length));
      const nextContent =
        content.slice(0, start) + emoji + content.slice(end);
      const nextCursor = start + emoji.length;
      setContent(nextContent);
      setSelection({ start: nextCursor, end: nextCursor });
      requestAnimationFrame(() => {
        contentInputRef.current?.focus();
      });
    },
    [content, selection],
  );

  // Web keyboard shortcuts (Ctrl+B / Cmd+B, Ctrl+I / Cmd+I) with reliable capture listener
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const handleKeyDown = (e: KeyboardEvent) => {
      const hasMod = e.ctrlKey || e.metaKey;
      if (!hasMod) return;
      const key = e.key.toLowerCase();
      if (key !== 'b' && key !== 'i') return;

      const activeEl = document.activeElement as HTMLTextAreaElement | null;
      if (!activeEl || activeEl.tagName !== 'TEXTAREA') return;

      e.preventDefault();
      e.stopPropagation();

      const marker = key === 'b' ? '**' : '*';
      const placeholder = key === 'b' ? 'in đậm' : 'in nghiêng';
      const start = activeEl.selectionStart ?? selection.start;
      const end = activeEl.selectionEnd ?? selection.end;
      const currentVal = activeEl.value ?? content;
      const selected = currentVal.slice(start, end);
      const inner = selected || placeholder;
      const wrapped = `${marker}${inner}${marker}`;
      const nextVal =
        currentVal.slice(0, start) + wrapped + currentVal.slice(end);
      setContent(nextVal);
      const nextStart = start + marker.length;
      const nextEnd = nextStart + inner.length;
      setSelection({ start: nextStart, end: nextEnd });
      requestAnimationFrame(() => {
        activeEl.focus();
        activeEl.setSelectionRange(nextStart, nextEnd);
      });
    };

    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, [content, selection]);

  // Also keep a lightweight no-op fallback for non-web TextInput prop
  const handleWebKeyPress = () => {};

  const handlePickImages = async () => {
    setFormError(null);
    const remaining = MAX_IMAGES - imageCount;
    if (remaining <= 0) {
      setFormError(`Mỗi bài viết tối đa ${MAX_IMAGES} ảnh.`);
      return;
    }

    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      setFormError('Vui lòng cấp quyền truy cập thư viện ảnh để tải ảnh lên.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsMultipleSelection: true,
      selectionLimit: remaining,
      quality: 0.85,
    });

    if (result.canceled || !result.assets?.length) return;

    const picked = result.assets.slice(0, remaining);
    await Promise.all(
      picked.map((asset, idx) => {
        const fileName =
          asset.fileName ||
          asset.uri.split('/').pop()?.split('?')[0] ||
          `photo-${Date.now()}-${idx}.jpg`;
        const mimeType = inferMimeFromName(fileName, asset.mimeType);
        const webFile =
          Platform.OS === 'web'
            ? (asset as unknown as { file?: File }).file
            : undefined;
        return uploadSingleAsset({
          uri: asset.uri,
          fileName,
          mimeType,
          fileSize: asset.fileSize,
          webFile,
        });
      }),
    );
  };

  const handlePickVideo = async () => {
    setFormError(null);
    if (videoCount >= MAX_VIDEOS) {
      setFormError(`Mỗi bài viết tối đa ${MAX_VIDEOS} video.`);
      return;
    }

    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      setFormError('Vui lòng cấp quyền truy cập thư viện để tải video lên.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['videos'],
      allowsMultipleSelection: false,
    });

    if (result.canceled || !result.assets?.[0]) return;
    const asset = result.assets[0];
    const fileName =
      asset.fileName ||
      asset.uri.split('/').pop()?.split('?')[0] ||
      `video-${Date.now()}.mp4`;
    const mimeType = inferMimeFromName(fileName, asset.mimeType);
    const webFile =
      Platform.OS === 'web'
        ? (asset as unknown as { file?: File }).file
        : undefined;
    await uploadSingleAsset({
      uri: asset.uri,
      fileName,
      mimeType,
      fileSize: asset.fileSize,
      webFile,
    });
  };

  const handleAddMediaUrl = () => {
    const trimmed = mediaUrlInput.trim();
    if (!trimmed) return;
    if (!isSafeHttpUrl(trimmed)) {
      setFormError(
        'Đường dẫn ảnh/video phải bắt đầu bằng http:// hoặc https://.',
      );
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
    setShowUrlBar(false);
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

  const handleSubmit = async () => {
    const isPublish = status === 'PUBLISHED';
    const trimmedTitle = title.trim();
    const trimmedContent = content.trim();

    if (mediaItems.some((m) => m.uploading)) {
      setFormError('Vui lòng chờ tải ảnh/video hoàn tất trước khi đăng.');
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
        setFormError('Vui lòng chọn làng nghề ở nút "Vị trí".');
        setVillageModalOpen(true);
        return;
      }
    } else {
      if (isPublish && !proposedName.trim()) {
        setFormError('Vui lòng nhập tên làng nghề đề xuất ở nút "Vị trí".');
        setVillageModalOpen(true);
        return;
      }
      if (proposedName.trim() && !proposedRegion) {
        setFormError('Vui lòng chọn vùng miền cho làng nghề đề xuất.');
        setVillageModalOpen(true);
        return;
      }
    }

    for (const ev of evidences) {
      if (ev.title.trim().length < 2) {
        setFormError(
          'Mỗi nguồn minh chứng cần có tiêu đề / tên nguồn (tối thiểu 2 ký tự).',
        );
        setEvidenceModalOpen(true);
        return;
      }
      if (ev.sourceUrl.trim() && !isSafeHttpUrl(ev.sourceUrl.trim())) {
        setFormError(
          'Link tài liệu tham khảo phải bắt đầu bằng http:// hoặc https://.',
        );
        setEvidenceModalOpen(true);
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
    setSubmitting(true);
    try {
      const payload = {
        status,
        title: trimmedTitle,
        content: trimmedContent || undefined,
        ...(villageMode === 'existing' && selectedVillageId
          ? { villageId: selectedVillageId, proposedVillageName: undefined }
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
        notify(
          'Thành công',
          isPublish
            ? 'Đã cập nhật bài viết thành công!'
            : 'Đã lưu thay đổi ở chế độ riêng tư.',
        );
        router.back();
      } else {
        await PostService.createPost(payload);
        notify(
          'Thành công',
          isPublish
            ? 'Đã đăng bài viết thành công! Bài viết đang chờ Admin xác minh.'
            : 'Đã lưu bài viết ở chế độ riêng tư (Bản nháp).',
        );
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
      setSubmitting(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.surface.white }]}>
        <View style={styles.centerCard}>
          <Ionicons
            name="lock-closed-outline"
            size={40}
            color={colors.brand.jadeGreen}
          />
          <Text style={styles.centerTitle}>Yêu cầu đăng nhập</Text>
          <Text style={styles.centerSub}>
            Chỉ thành viên hoặc nghệ nhân đã đăng nhập mới có thể đăng bài.
          </Text>
          <PrimaryButton
            label="Đăng nhập ngay"
            onPress={() => router.replace('/(auth)/login')}
          />
          <SecondaryButton label="Quay lại" onPress={() => router.back()} />
        </View>
      </SafeAreaView>
    );
  }

  if (editLoading) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.surface.white }]}>
        <View style={styles.centerCard}>
          <ActivityIndicator color={colors.brand.jadeGreen} />
          <Text style={styles.centerSub}>Đang tải nội dung bài viết...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (editLoadError) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: colors.surface.white }]}>
        <View style={styles.centerCard}>
          <Ionicons
            name="alert-circle-outline"
            size={40}
            color={colors.semantic.error}
          />
          <Text style={styles.centerTitle}>Không thể chỉnh sửa</Text>
          <Text style={styles.centerSub}>{editLoadError}</Text>
          <SecondaryButton label="Quay lại" onPress={() => router.back()} />
        </View>
      </SafeAreaView>
    );
  }

  const selectedVillage = villages.find((v) => v.id === selectedVillageId);
  const locationPillLabel =
    villageMode === 'propose' && proposedName.trim()
      ? proposedName.trim()
      : selectedVillage
      ? selectedVillage.name
      : 'Vị trí';

  const filteredVillages = villages.filter((v) => {
    const q = villageSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      v.name.toLowerCase().includes(q) || v.province.toLowerCase().includes(q)
    );
  });

  const uploadedImages = mediaItems
    .filter((m) => m.mediaType === 'IMAGE' && m.url && !m.error)
    .map((m) => ({ url: m.url, caption: m.caption || undefined }));

  const canSubmit = !submitting && title.trim().length > 0;

  return (
    <SafeAreaView
      style={[
        styles.safe,
        { backgroundColor: theme.isDark ? theme.surfaceCard : colors.surface.white },
      ]}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        {/* Minimal Social-Media Top Header */}
        <View style={[styles.topHeader, { borderBottomColor: theme.border }]}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Đóng"
            onPress={() => router.back()}
            hitSlop={10}
            style={styles.closeBtn}
          >
            <Ionicons name="close" size={26} color={theme.textPrimary} />
          </Pressable>
          <Text style={[styles.headerTitle, { color: theme.textPrimary }]}>
            {isEditMode ? 'Chỉnh sửa bài viết' : 'Bài viết mới'}
          </Text>
          <Pressable
            disabled={!canSubmit}
            onPress={handleSubmit}
            style={[
              styles.headerPostBtn,
              !canSubmit && styles.headerPostBtnDisabled,
            ]}
          >
            {submitting ? (
              <ActivityIndicator size="small" color={colors.surface.white} />
            ) : (
              <Text
                style={[
                  styles.headerPostBtnText,
                  !canSubmit && styles.headerPostBtnTextDisabled,
                ]}
              >
                {isEditMode ? 'Lưu' : status === 'PRIVATE' ? 'Lưu nháp' : 'Đăng'}
              </Text>
            )}
          </Pressable>
        </View>

        <ScrollView
          style={styles.flex}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Author Row */}
          <View style={styles.authorRow}>
            {user.avatar_url ? (
              <Image
                source={{ uri: user.avatar_url }}
                style={styles.authorAvatar}
              />
            ) : (
              <View style={styles.authorAvatarFallback}>
                <Text style={styles.authorAvatarText}>
                  {user.avatar_initials || user.name.slice(0, 1).toUpperCase()}
                </Text>
              </View>
            )}
            <View style={styles.flex}>
              <View style={styles.authorNameRow}>
                <Text style={[styles.authorName, { color: theme.textPrimary }]}>
                  {user.name}
                </Text>
                {user.is_verified_artisan ? (
                  <Ionicons
                    name="shield-checkmark"
                    size={16}
                    color={colors.brand.jadeGreen}
                  />
                ) : null}
              </View>
            </View>
          </View>

          {/* Compact Social Pills (Visibility / Location / Evidence) */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.pillRow}
          >
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Chọn chế độ hiển thị"
              onPress={() => setVisibilityModalOpen(true)}
              style={[styles.actionPill, styles.actionPillActive]}
            >
              <Ionicons
                name={status === 'PUBLISHED' ? 'globe-outline' : 'lock-closed-outline'}
                size={14}
                color={colors.brand.jadeGreen}
              />
              <Text style={styles.actionPillText}>
                {status === 'PUBLISHED' ? 'Công khai' : 'Cá nhân'}
              </Text>
              <Ionicons
                name="chevron-down"
                size={13}
                color={colors.brand.deepGreen}
              />
            </Pressable>

            <Pressable
              onPress={() => setVillageModalOpen(true)}
              style={[
                styles.actionPill,
                (selectedVillage || proposedName.trim()) && styles.actionPillActive,
              ]}
            >
              <Ionicons
                name="location"
                size={14}
                color={colors.brand.jadeGreen}
              />
              <Text style={styles.actionPillText} numberOfLines={1}>
                {locationPillLabel}
              </Text>
            </Pressable>

            <Pressable
              onPress={() => setEvidenceModalOpen(true)}
              style={[
                styles.actionPill,
                evidences.length > 0 && styles.actionPillActive,
              ]}
            >
              <Ionicons
                name="shield-checkmark-outline"
                size={14}
                color={colors.brand.deepGreen}
              />
              <Text style={styles.actionPillText}>
                {evidences.length > 0
                  ? `Minh chứng (${evidences.length})`
                  : 'Minh chứng'}
              </Text>
            </Pressable>
          </ScrollView>

          {/* Clearly Separated Title & Content Sections */}
          <View style={styles.fieldBlock}>
            <View style={styles.fieldLabelRow}>
              <Text style={styles.fieldLabel}>Tiêu đề bài viết</Text>
              <Text style={styles.fieldCounter}>{title.length}/200</Text>
            </View>
            <TextInput
              value={title}
              onChangeText={setTitle}
              placeholder="Nhập tiêu đề ngắn gọn, rõ ràng..."
              placeholderTextColor={colors.text.secondary}
              maxLength={200}
              style={[styles.titleInput, { color: theme.textPrimary }]}
            />
          </View>

          <View style={styles.fieldBlock}>
            <View style={styles.fieldLabelRow}>
              <Text style={styles.fieldLabel}>Nội dung chia sẻ</Text>
              <Text style={styles.fieldCounter}>{content.length}/10000</Text>
            </View>
            {Platform.OS === 'web' ? (
              <WebRichTextEditor
                ref={webEditorRef}
                value={content}
                onChangeText={setContent}
                placeholder="Bạn đang nghĩ gì? (Ctrl+B đậm, Ctrl+I nghiêng, Ctrl+V dán ảnh)"
                textColor={theme.textPrimary}
                minHeight={170}
                maxLength={10000}
              />
            ) : (
              <>
                <TextInput
                  ref={contentInputRef}
                  value={content}
                  onChangeText={setContent}
                  selection={selection}
                  onSelectionChange={(
                    e: NativeSyntheticEvent<{
                      selection: { start: number; end: number };
                    }>,
                  ) => setSelection(e.nativeEvent.selection)}
                  onKeyPress={handleWebKeyPress}
                  placeholder="Bạn đang nghĩ gì? Chia sẻ trải nghiệm làng nghề của bạn..."
                  placeholderTextColor={colors.text.secondary}
                  multiline
                  maxLength={10000}
                  textAlignVertical="top"
                  style={[styles.contentInput, { color: theme.textPrimary }]}
                />

                {/\*[^*\n]+\*/.test(content) ? (
                  <View style={styles.livePreviewBox}>
                    <View style={styles.livePreviewHeader}>
                      <Ionicons
                        name="eye-outline"
                        size={14}
                        color={colors.brand.jadeGreen}
                      />
                      <Text style={styles.livePreviewLabel}>
                        Xem trước định dạng
                      </Text>
                    </View>
                    <RichPostText
                      text={content}
                      style={[
                        styles.livePreviewText,
                        { color: theme.textPrimary },
                      ]}
                    />
                  </View>
                ) : null}
              </>
            )}
          </View>

          {/* Error Banner */}
          {formError ? (
            <View style={styles.errorBanner}>
              <Ionicons
                name="alert-circle"
                size={16}
                color={colors.semantic.error}
              />
              <Text style={styles.errorBannerText}>{formError}</Text>
              <Pressable onPress={() => setFormError(null)} hitSlop={8}>
                <Ionicons name="close" size={16} color={colors.semantic.error} />
              </Pressable>
            </View>
          ) : null}

          {/* Media Grid Preview */}
          {mediaItems.length > 0 ? (
            <View style={styles.mediaGrid}>
              {mediaItems.map((item) => {
                const imgIdx = uploadedImages.findIndex(
                  (img) => img.url === item.url,
                );
                return (
                  <View key={item.localId} style={styles.mediaTile}>
                    {item.uploading ? (
                      <View style={styles.mediaPlaceholder}>
                        <ActivityIndicator color={colors.brand.jadeGreen} />
                        <Text style={styles.mediaHint}>Đang tải...</Text>
                      </View>
                    ) : item.error ? (
                      <View style={styles.mediaPlaceholder}>
                        <Ionicons
                          name="alert-circle-outline"
                          size={22}
                          color={colors.semantic.error}
                        />
                        <Text style={styles.mediaErrorText} numberOfLines={2}>
                          {item.error}
                        </Text>
                      </View>
                    ) : item.mediaType === 'IMAGE' ? (
                      <Pressable
                        onPress={() => {
                          if (imgIdx >= 0) setLightboxIndex(imgIdx);
                        }}
                        style={styles.flex}
                      >
                        <Image
                          source={{ uri: item.url }}
                          style={styles.mediaTileImg}
                          resizeMode="cover"
                        />
                      </Pressable>
                    ) : (
                      <View style={styles.mediaPlaceholder}>
                        <Ionicons
                          name="videocam"
                          size={28}
                          color={colors.brand.jadeGreen}
                        />
                        <Text style={styles.mediaHint}>Video đã tải</Text>
                      </View>
                    )}

                    <Pressable
                      onPress={() =>
                        setMediaItems((prev) =>
                          prev.filter((m) => m.localId !== item.localId),
                        )
                      }
                      style={styles.mediaRemoveBtn}
                    >
                      <Ionicons
                        name="close"
                        size={14}
                        color={colors.surface.white}
                      />
                    </Pressable>
                  </View>
                );
              })}
            </View>
          ) : null}

          {/* Inline Add URL Bar */}
          {showUrlBar ? (
            <View style={styles.inlineUrlBox}>
              <TextInput
                value={mediaUrlInput}
                onChangeText={setMediaUrlInput}
                placeholder="Dán link ảnh hoặc video https://..."
                placeholderTextColor={colors.text.secondary}
                autoCapitalize="none"
                style={styles.inlineUrlInput}
              />
              <Pressable onPress={handleAddMediaUrl} style={styles.inlineAddBtn}>
                <Text style={styles.inlineAddBtnText}>Thêm</Text>
              </Pressable>
            </View>
          ) : null}

          {/* Emoji Picker Row */}
          {showEmojiBar ? (
            <View style={styles.emojiBar}>
              {QUICK_EMOJIS.map((emoji) => (
                <Pressable
                  key={emoji}
                  onPress={() => insertEmoji(emoji)}
                  style={styles.emojiBtn}
                >
                  <Text style={styles.emojiText}>{emoji}</Text>
                </Pressable>
              ))}
            </View>
          ) : null}
        </ScrollView>

        {/* Floating Bottom Pill Toolbar (matching reference screenshot) */}
        <View style={styles.bottomDock}>
          <View style={[styles.floatingToolbar, SOFT_SHADOW]}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Chọn nhiều ảnh"
              onPress={handlePickImages}
              style={styles.toolIconBtn}
            >
              <Ionicons
                name="image-outline"
                size={22}
                color={colors.brand.jadeGreen}
              />
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Chọn video"
              onPress={handlePickVideo}
              style={styles.toolIconBtn}
            >
              <Ionicons
                name="videocam-outline"
                size={22}
                color={colors.brand.deepGreen}
              />
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="In đậm (Ctrl+B)"
              onPress={() => applyFormat('**')}
              style={styles.toolIconBtn}
            >
              <Text style={styles.formatToolBold}>B</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="In nghiêng (Ctrl+I)"
              onPress={() => applyFormat('*')}
              style={styles.toolIconBtn}
            >
              <Text style={styles.formatToolItalic}>I</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Chèn emoji"
              onPress={() => setShowEmojiBar((v) => !v)}
              style={[
                styles.toolIconBtn,
                showEmojiBar && styles.toolIconBtnActive,
              ]}
            >
              <Ionicons
                name="happy-outline"
                size={22}
                color={colors.brand.deepGreen}
              />
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Dán link ảnh hoặc video"
              onPress={() => setShowUrlBar((v) => !v)}
              style={[
                styles.toolIconBtn,
                showUrlBar && styles.toolIconBtnActive,
              ]}
            >
              <Ionicons
                name="link-outline"
                size={22}
                color={colors.brand.deepGreen}
              />
            </Pressable>
          </View>

          <Pressable
            disabled={!canSubmit}
            onPress={handleSubmit}
            style={[
              styles.bottomSubmitPill,
              !canSubmit && styles.bottomSubmitPillDisabled,
            ]}
          >
            <Text
              style={[
                styles.bottomSubmitText,
                !canSubmit && styles.bottomSubmitTextDisabled,
              ]}
            >
              {isEditMode ? 'Lưu' : 'Tiếp'}
            </Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>

      {/* Visibility Picker Modal (Công khai / Cá nhân) */}
      <Modal
        visible={visibilityModalOpen}
        animationType="slide"
        transparent
        onRequestClose={() => setVisibilityModalOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Chế độ hiển thị</Text>
              <Pressable onPress={() => setVisibilityModalOpen(false)}>
                <Ionicons name="close" size={24} color={colors.brand.deepGreen} />
              </Pressable>
            </View>

            <View style={styles.gap8}>
              <Pressable
                onPress={() => {
                  setStatus('PUBLISHED');
                  setVisibilityModalOpen(false);
                }}
                style={[
                  styles.villageListRow,
                  status === 'PUBLISHED' && styles.villageListRowActive,
                ]}
              >
                <Ionicons
                  name="globe-outline"
                  size={22}
                  color={colors.brand.jadeGreen}
                />
                <View style={styles.flex}>
                  <Text style={styles.villageRowName}>Công khai</Text>
                  <Text style={styles.villageRowSub}>
                    Hiển thị trên bảng tin để mọi người cùng xem và tương tác
                  </Text>
                </View>
                {status === 'PUBLISHED' ? (
                  <Ionicons
                    name="checkmark-circle"
                    size={22}
                    color={colors.brand.jadeGreen}
                  />
                ) : null}
              </Pressable>

              <Pressable
                onPress={() => {
                  setStatus('PRIVATE');
                  setVisibilityModalOpen(false);
                }}
                style={[
                  styles.villageListRow,
                  status === 'PRIVATE' && styles.villageListRowActive,
                ]}
              >
                <Ionicons
                  name="lock-closed-outline"
                  size={22}
                  color={colors.brand.deepGreen}
                />
                <View style={styles.flex}>
                  <Text style={styles.villageRowName}>Cá nhân</Text>
                  <Text style={styles.villageRowSub}>
                    Chỉ mình bạn thấy trong trang cá nhân (lưu bản nháp)
                  </Text>
                </View>
                {status === 'PRIVATE' ? (
                  <Ionicons
                    name="checkmark-circle"
                    size={22}
                    color={colors.brand.jadeGreen}
                  />
                ) : null}
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      {/* Village Picker Modal */}
      <Modal
        visible={villageModalOpen}
        animationType="slide"
        transparent
        onRequestClose={() => setVillageModalOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Chọn làng nghề</Text>
              <Pressable onPress={() => setVillageModalOpen(false)}>
                <Ionicons name="close" size={24} color={colors.brand.deepGreen} />
              </Pressable>
            </View>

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
                  Làng có sẵn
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
                  + Đề xuất mới
                </Text>
              </Pressable>
            </View>

            <ScrollView style={styles.modalScroll} keyboardShouldPersistTaps="handled">
              {villageMode === 'existing' ? (
                <View style={styles.gap8}>
                  <TextInput
                    value={villageSearch}
                    onChangeText={setVillageSearch}
                    placeholder="Tìm tên làng nghề hoặc tỉnh/thành..."
                    placeholderTextColor={colors.text.secondary}
                    style={styles.modalInput}
                  />
                  {villagesStatus === 'loading' ? (
                    <ActivityIndicator color={colors.brand.jadeGreen} />
                  ) : villagesStatus === 'error' ? (
                    <Pressable onPress={loadVillages}>
                      <Text style={styles.retryText}>
                        Không thể tải danh sách. Chạm để thử lại.
                      </Text>
                    </Pressable>
                  ) : (
                    filteredVillages.map((v) => {
                      const active = selectedVillageId === v.id;
                      return (
                        <Pressable
                          key={v.id}
                          onPress={() => {
                            setSelectedVillageId(v.id);
                            setVillageModalOpen(false);
                          }}
                          style={[
                            styles.villageListRow,
                            active && styles.villageListRowActive,
                          ]}
                        >
                          <Ionicons
                            name="location-outline"
                            size={18}
                            color={colors.brand.jadeGreen}
                          />
                          <View style={styles.flex}>
                            <Text style={styles.villageRowName}>{v.name}</Text>
                            <Text style={styles.villageRowSub}>
                              {v.province} · {REGION_LABELS[v.region]}
                            </Text>
                          </View>
                          {active ? (
                            <Ionicons
                              name="checkmark-circle"
                              size={20}
                              color={colors.brand.jadeGreen}
                            />
                          ) : null}
                        </Pressable>
                      );
                    })
                  )}
                </View>
              ) : (
                <View style={styles.gap8}>
                  <TextInput
                    value={proposedName}
                    onChangeText={setProposedName}
                    placeholder="Tên làng nghề đề xuất *"
                    placeholderTextColor={colors.text.secondary}
                    style={styles.modalInput}
                  />
                  <TextInput
                    value={proposedProvince}
                    onChangeText={setProposedProvince}
                    placeholder="Tỉnh / Thành phố (tùy chọn)"
                    placeholderTextColor={colors.text.secondary}
                    style={styles.modalInput}
                  />
                  <Text style={styles.modalSubLabel}>Vùng miền *</Text>
                  <View style={styles.chipWrap}>
                    {REGIONS.map((region) => {
                      const active = proposedRegion === region;
                      return (
                        <Pressable
                          key={region}
                          onPress={() => setProposedRegion(region)}
                          style={[
                            styles.regionChip,
                            active && styles.regionChipActive,
                          ]}
                        >
                          <Text
                            style={[
                              styles.regionChipText,
                              active && styles.regionChipTextActive,
                            ]}
                          >
                            {REGION_LABELS[region]}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                  <PrimaryButton
                    label="Xong"
                    onPress={() => setVillageModalOpen(false)}
                  />
                </View>
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Evidence Modal */}
      <Modal
        visible={evidenceModalOpen}
        animationType="slide"
        transparent
        onRequestClose={() => setEvidenceModalOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                Nguồn minh chứng ({evidences.length}/{MAX_EVIDENCES})
              </Text>
              <Pressable onPress={() => setEvidenceModalOpen(false)}>
                <Ionicons name="close" size={24} color={colors.brand.deepGreen} />
              </Pressable>
            </View>
            <ScrollView style={styles.modalScroll} keyboardShouldPersistTaps="handled">
              <Text style={styles.modalHint}>
                Đính kèm tên nghệ nhân phỏng vấn, ảnh chụp thực tế hoặc link tài
                liệu giúp Admin kiểm chứng độ chính xác nhanh hơn.
              </Text>
              <View style={styles.gap8}>
                {evidences.map((ev, idx) => (
                  <View key={ev.localId} style={styles.evidenceBox}>
                    <View style={styles.modalHeader}>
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
                      style={styles.modalInput}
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
                      style={styles.modalInput}
                    />
                    <TextInput
                      value={ev.sourceUrl}
                      onChangeText={(v) =>
                        handleUpdateEvidence(ev.localId, { sourceUrl: v })
                      }
                      placeholder="Link tài liệu tham khảo https://..."
                      placeholderTextColor={colors.text.secondary}
                      autoCapitalize="none"
                      style={styles.modalInput}
                    />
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
                    <TextInput
                      value={ev.description}
                      onChangeText={(v) =>
                        handleUpdateEvidence(ev.localId, { description: v })
                      }
                      placeholder="Ghi chú ngắn (tùy chọn)"
                      placeholderTextColor={colors.text.secondary}
                      style={styles.modalInput}
                    />
                  </View>
                ))}
                <Pressable
                  disabled={evidences.length >= MAX_EVIDENCES}
                  onPress={handleAddEvidence}
                  style={[
                    styles.addEvidenceBtn,
                    evidences.length >= MAX_EVIDENCES && { opacity: 0.45 },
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
                <PrimaryButton
                  label="Xong"
                  onPress={() => setEvidenceModalOpen(false)}
                />
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Reusable Image Lightbox */}
      <ImageLightbox
        visible={lightboxIndex !== null}
        images={uploadedImages}
        initialIndex={lightboxIndex ?? 0}
        onClose={() => setLightboxIndex(null)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  flex: { flex: 1 },
  gap8: { gap: 8 },
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  closeBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '700',
  },
  headerPostBtn: {
    backgroundColor: colors.brand.jadeGreen,
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: radii.pill,
    minWidth: 64,
    alignItems: 'center',
  },
  headerPostBtnDisabled: {
    backgroundColor: '#E5E7EB',
  },
  headerPostBtnText: {
    color: colors.surface.white,
    fontSize: 13.5,
    fontWeight: '700',
  },
  headerPostBtnTextDisabled: {
    color: '#9CA3AF',
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 110,
    gap: 12,
  },
  authorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  authorAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.surface.parchment,
  },
  authorAvatarFallback: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.surface.jadeTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  authorAvatarText: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.brand.jadeGreen,
  },
  authorNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  authorName: {
    fontSize: 16,
    fontWeight: '700',
  },
  pillRow: {
    gap: 8,
    paddingVertical: 2,
  },
  actionPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    backgroundColor: colors.surface.white,
    maxWidth: 200,
  },
  actionPillActive: {
    backgroundColor: '#E6F4EF',
    borderColor: colors.brand.jadeGreen,
  },
  actionPillText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.brand.deepGreen,
  },
  fieldBlock: {
    gap: 6,
  },
  fieldLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 2,
  },
  fieldLabel: {
    fontSize: 13.5,
    fontWeight: '700',
    color: colors.brand.deepGreen,
  },
  fieldCounter: {
    fontSize: 11.5,
    color: colors.text.secondary,
  },
  titleInput: {
    fontSize: 17,
    fontWeight: '700',
    paddingVertical: 11,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    borderRadius: radii.md,
    backgroundColor: '#FFFDF5',
  },
  contentInput: {
    fontSize: 15.5,
    lineHeight: 23,
    minHeight: 170,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    borderRadius: radii.md,
    backgroundColor: '#FFFDF5',
  },
  livePreviewBox: {
    backgroundColor: '#F3FAF7',
    borderWidth: 1,
    borderColor: '#C5E1D6',
    borderRadius: radii.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 4,
    marginTop: 2,
  },
  livePreviewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  livePreviewLabel: {
    fontSize: 11.5,
    fontWeight: '700',
    color: colors.brand.jadeGreen,
  },
  livePreviewText: {
    fontSize: 15,
    lineHeight: 22,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FDECEC',
    borderWidth: 1,
    borderColor: colors.semantic.error,
    borderRadius: radii.md,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  errorBannerText: {
    flex: 1,
    fontSize: 12.5,
    color: colors.semantic.error,
    fontWeight: '600',
  },
  mediaGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  mediaTile: {
    width: '31.5%',
    aspectRatio: 1,
    borderRadius: radii.md,
    overflow: 'hidden',
    backgroundColor: colors.surface.cream,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    position: 'relative',
  },
  mediaTileImg: {
    width: '100%',
    height: '100%',
  },
  mediaPlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    padding: 6,
  },
  mediaHint: {
    fontSize: 11,
    color: colors.text.secondary,
  },
  mediaErrorText: {
    fontSize: 10,
    color: colors.semantic.error,
    textAlign: 'center',
  },
  mediaRemoveBtn: {
    position: 'absolute',
    top: 5,
    right: 5,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: 'rgba(0,0,0,0.65)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  inlineUrlBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.surface.cream,
    borderRadius: radii.md,
    padding: 8,
    borderWidth: 1,
    borderColor: colors.border.subtle,
  },
  inlineUrlInput: {
    flex: 1,
    fontSize: 13.5,
    paddingHorizontal: 8,
    paddingVertical: 6,
    color: colors.text.primary,
  },
  inlineAddBtn: {
    backgroundColor: colors.brand.jadeGreen,
    borderRadius: radii.sm,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  inlineAddBtnText: {
    color: colors.surface.white,
    fontSize: 13,
    fontWeight: '700',
  },
  emojiBar: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    padding: 10,
    borderRadius: radii.md,
    backgroundColor: colors.surface.cream,
    borderWidth: 1,
    borderColor: colors.border.subtle,
  },
  emojiBtn: {
    width: 38,
    height: 38,
    borderRadius: radii.sm,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface.white,
  },
  emojiText: {
    fontSize: 20,
  },
  bottomDock: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    paddingHorizontal: 14,
    paddingTop: 8,
    paddingBottom: Platform.OS === 'ios' ? 20 : 12,
  },
  floatingToolbar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    backgroundColor: colors.surface.white,
    borderRadius: radii.pill,
    paddingVertical: 8,
    paddingHorizontal: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  toolIconBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toolIconBtnActive: {
    backgroundColor: '#E6F4EF',
  },
  formatToolBold: {
    fontSize: 17,
    fontWeight: '800',
    color: colors.brand.deepGreen,
  },
  formatToolItalic: {
    fontSize: 17,
    fontWeight: '600',
    fontStyle: 'italic',
    color: colors.brand.deepGreen,
    fontFamily: SERIF_FONT,
  },
  bottomSubmitPill: {
    backgroundColor: colors.brand.jadeGreen,
    borderRadius: radii.pill,
    paddingHorizontal: 22,
    paddingVertical: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bottomSubmitPillDisabled: {
    backgroundColor: '#E5E7EB',
  },
  bottomSubmitText: {
    color: colors.surface.white,
    fontSize: 14.5,
    fontWeight: '700',
  },
  bottomSubmitTextDisabled: {
    color: '#9CA3AF',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: colors.surface.white,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    maxHeight: '80%',
    padding: 18,
    gap: 12,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.brand.deepGreen,
    fontFamily: SERIF_FONT,
  },
  modalScroll: {
    maxHeight: 420,
  },
  modalHint: {
    fontSize: 13,
    color: colors.text.secondary,
    marginBottom: 10,
    lineHeight: 18,
  },
  modalInput: {
    borderWidth: 1,
    borderColor: colors.border.subtle,
    borderRadius: radii.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: colors.text.primary,
    backgroundColor: colors.surface.cream,
  },
  modalSubLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.text.secondary,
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
  villageListRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border.subtle,
  },
  villageListRowActive: {
    backgroundColor: '#E6F4EF',
    borderColor: colors.brand.jadeGreen,
  },
  villageRowName: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.brand.deepGreen,
  },
  villageRowSub: {
    fontSize: 12,
    color: colors.text.secondary,
  },
  retryText: {
    fontSize: 13,
    color: colors.brand.jadeGreen,
    fontWeight: '600',
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 8,
  },
  regionChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    backgroundColor: colors.surface.cream,
  },
  regionChipActive: {
    backgroundColor: '#E6F4EF',
    borderColor: colors.brand.jadeGreen,
  },
  regionChipText: {
    fontSize: 13,
    color: colors.text.primary,
  },
  regionChipTextActive: {
    color: colors.brand.jadeGreen,
    fontWeight: '700',
  },
  evidenceBox: {
    gap: 8,
    padding: 12,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    backgroundColor: colors.surface.cream,
  },
  evidenceIndex: {
    fontSize: 13,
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
    backgroundColor: colors.surface.white,
  },
  evidenceUploadText: {
    fontSize: 12.5,
    color: colors.brand.jadeGreen,
    fontWeight: '600',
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
  },
  addEvidenceText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.brand.jadeGreen,
  },
  centerCard: {
    margin: 24,
    padding: 24,
    borderRadius: radii.lg,
    backgroundColor: colors.surface.white,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    alignItems: 'center',
    gap: 12,
  },
  centerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.brand.deepGreen,
    fontFamily: SERIF_FONT,
  },
  centerSub: {
    fontSize: 14,
    color: colors.text.secondary,
    textAlign: 'center',
  },
});
