import React, { useState } from 'react';
import {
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
} from 'react-native';
import { useRouter } from 'expo-router';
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
import { useAppTheme } from '@/theme/useAppTheme';

export interface EditProfileValues {
  name: string;
  email: string;
  phone_number: string;
  bio: string;
  avatar_url: string;
  cover_url: string;
  currentPassword?: string;
  newPassword?: string;
}

interface EditProfileModalProps {
  visible: boolean;
  initialName: string;
  initialEmail: string;
  initialPhone: string;
  initialBio: string;
  initialAvatarUrl: string;
  initialCoverUrl: string;
  initialInitials: string;
  onClose: () => void;
  onSave: (values: EditProfileValues) => Promise<void> | void;
}

const BIO_MAX_LENGTH = 300;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DEFAULT_COVER_PREVIEW =
  'https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?auto=format&fit=crop&w=1000&q=80';

export function EditProfileModal({
  visible,
  initialName,
  initialEmail,
  initialPhone,
  initialBio,
  initialAvatarUrl,
  initialCoverUrl,
  initialInitials,
  onClose,
  onSave,
}: EditProfileModalProps) {
  const router = useRouter();
  const theme = useAppTheme();
  const [name, setName] = useState(initialName);
  const [email, setEmail] = useState(initialEmail);
  const [phoneNumber, setPhoneNumber] = useState(initialPhone);
  const [bio, setBio] = useState(initialBio);
  const [avatarUrl, setAvatarUrl] = useState(initialAvatarUrl);
  const [coverUrl, setCoverUrl] = useState(initialCoverUrl);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPasswords, setShowPasswords] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const trimmedName = name.trim();
  const trimmedEmail = email.trim().toLowerCase();
  const trimmedPhone = phoneNumber.trim();
  const trimmedBio = bio.trim();
  const trimmedAvatar = avatarUrl.trim();
  const trimmedCover = coverUrl.trim();
  const wantsPasswordChange = Boolean(
    currentPassword || newPassword || confirmPassword
  );
  const hasChanges =
    trimmedName !== initialName.trim() ||
    trimmedEmail !== initialEmail.trim().toLowerCase() ||
    trimmedPhone !== initialPhone.trim() ||
    trimmedBio !== initialBio.trim() ||
    trimmedAvatar !== initialAvatarUrl.trim() ||
    trimmedCover !== initialCoverUrl.trim() ||
    wantsPasswordChange;

  const pickImageFromLibrary = async (
    aspect: [number, number],
    onSuccess: (uri: string) => void
  ) => {
    try {
      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        setError('Vui lòng cấp quyền truy cập thư viện ảnh để chọn ảnh.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect,
        quality: 0.4,
        base64: true,
      });

      if (result.canceled || !result.assets?.[0]) {
        return;
      }

      const asset = result.assets[0];
      const mimeType = asset.mimeType || 'image/jpeg';
      const nextUri = asset.base64
        ? `data:${mimeType};base64,${asset.base64}`
        : asset.uri;

      setError(null);
      onSuccess(nextUri);
    } catch {
      setError('Không thể mở thư viện ảnh trên thiết bị.');
    }
  };

  const handlePickAvatar = () => pickImageFromLibrary([1, 1], setAvatarUrl);
  const handlePickCover = () => pickImageFromLibrary([16, 9], setCoverUrl);

  const handleSave = async () => {
    if (trimmedName.length < 2 || trimmedName.length > 80) {
      setError('Tên hiển thị phải từ 2 đến 80 ký tự.');
      return;
    }
    if (!EMAIL_REGEX.test(trimmedEmail)) {
      setError('Email không đúng định dạng.');
      return;
    }
    if (trimmedPhone && !/^[0-9+\s()-]{8,20}$/.test(trimmedPhone)) {
      setError('Số điện thoại phải từ 8–20 ký tự số hợp lệ.');
      return;
    }
    if (trimmedBio.length > BIO_MAX_LENGTH) {
      setError(`Tiểu sử ngắn tối đa ${BIO_MAX_LENGTH} ký tự.`);
      return;
    }
    if (wantsPasswordChange) {
      if (!currentPassword) {
        setError('Vui lòng nhập mật khẩu hiện tại để đổi mật khẩu.');
        return;
      }
      if (newPassword.length < 8) {
        setError('Mật khẩu mới phải có ít nhất 8 ký tự.');
        return;
      }
      if (newPassword !== confirmPassword) {
        setError('Xác nhận mật khẩu mới chưa khớp.');
        return;
      }
    }

    setError(null);
    setSaving(true);
    try {
      await onSave({
        name: trimmedName,
        email: trimmedEmail,
        phone_number: trimmedPhone,
        bio: trimmedBio,
        avatar_url: trimmedAvatar,
        cover_url: trimmedCover,
        ...(wantsPasswordChange ? { currentPassword, newPassword } : {}),
      });
      onClose();
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Không thể cập nhật hồ sơ. Vui lòng thử lại.';
      setError(msg);
      if (Platform.OS !== 'web') {
        Alert.alert('Không thể lưu thay đổi', msg);
      }
    } finally {
      setSaving(false);
    }
  };

  const inputStyle = [
    styles.input,
    {
      backgroundColor: theme.isDark ? theme.surfaceMuted : colors.surface.cream,
      borderColor: theme.border,
      color: theme.textPrimary,
    },
  ];

  return (
    <Modal
      visible={visible}
      animationType="slide"
      onRequestClose={onClose}
    >
      <HeritageMobileCanvas showTopClouds showBottomWaves>
        <SafeAreaView style={styles.safe}>
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            style={styles.flex}
          >
            <View style={styles.headerRow}>
              <Pressable
                onPress={onClose}
                hitSlop={8}
                style={[
                  styles.iconCircleBtn,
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
              <Text style={[styles.title, { color: theme.textPrimary }]}>
                Chỉnh sửa hồ sơ
              </Text>
              <Pressable
                onPress={() => {
                  onClose();
                  router.push('/account/settings');
                }}
                hitSlop={8}
                style={[
                  styles.iconCircleBtn,
                  SOFT_SHADOW,
                  {
                    backgroundColor: theme.surfaceCard,
                    borderColor: theme.border,
                  },
                ]}
              >
                <Ionicons
                  name="settings-outline"
                  size={19}
                  color={theme.textPrimary}
                />
              </Pressable>
            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.formScroll}
              keyboardShouldPersistTaps="handled"
            >
              <View style={styles.avatarSection}>
                <Pressable onPress={handlePickAvatar} style={styles.avatarBtn}>
                  {trimmedAvatar ? (
                    <Image
                      source={{ uri: trimmedAvatar }}
                      style={styles.avatarImg}
                    />
                  ) : (
                    <View
                      style={[
                        styles.avatarFallback,
                        theme.isDark && { backgroundColor: theme.surfaceMuted },
                      ]}
                    >
                      <Text
                        style={[
                          styles.avatarFallbackText,
                          { color: theme.textPrimary },
                        ]}
                      >
                        {initialInitials}
                      </Text>
                    </View>
                  )}
                  <View style={styles.cameraBadge}>
                    <Ionicons
                      name="camera"
                      size={14}
                      color={colors.text.onPrimary}
                    />
                  </View>
                </Pressable>

                <View style={styles.avatarActionRow}>
                  <Pressable
                    onPress={handlePickAvatar}
                    style={[
                      styles.changePhotoBtn,
                      {
                        backgroundColor: theme.surfaceCard,
                        borderColor: theme.accent,
                      },
                    ]}
                  >
                    <Text
                      style={[styles.pickLink, { color: theme.textPrimary }]}
                    >
                      Thay đổi ảnh
                    </Text>
                  </Pressable>
                  {trimmedAvatar ? (
                    <Pressable onPress={() => setAvatarUrl('')}>
                      <Text style={styles.removeLink}>Xóa ảnh</Text>
                    </Pressable>
                  ) : null}
                </View>
              </View>

              <View style={styles.fieldGroup}>
                <View style={styles.labelRow}>
                  <Text style={[styles.label, { color: theme.textPrimary }]}>
                    Ảnh bìa
                  </Text>
                  <View style={styles.avatarActionRow}>
                    <Pressable onPress={handlePickCover}>
                      <Text style={[styles.togglePass, { color: theme.accent }]}>
                        Thay đổi ảnh bìa
                      </Text>
                    </Pressable>
                    {trimmedCover ? (
                      <Pressable onPress={() => setCoverUrl('')}>
                        <Text style={styles.removeLink}>Mặc định</Text>
                      </Pressable>
                    ) : null}
                  </View>
                </View>
                <Pressable
                  onPress={handlePickCover}
                  style={[styles.coverPreviewWrap, { borderColor: theme.border }]}
                >
                  <Image
                    source={{ uri: trimmedCover || DEFAULT_COVER_PREVIEW }}
                    style={styles.coverPreviewImg}
                    resizeMode="cover"
                  />
                </Pressable>
              </View>

              <View style={styles.fieldGroup}>
                <Text style={[styles.label, { color: theme.textPrimary }]}>
                  Tên hiển thị *
                </Text>
                <TextInput
                  value={name}
                  onChangeText={setName}
                  placeholder="Nhập tên hiển thị"
                  placeholderTextColor={theme.textSecondary}
                  maxLength={80}
                  style={inputStyle}
                />
              </View>

              <View style={styles.fieldGroup}>
                <Text style={[styles.label, { color: theme.textPrimary }]}>
                  Email *
                </Text>
                <TextInput
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  placeholder="email@domain.vn"
                  placeholderTextColor={theme.textSecondary}
                  style={inputStyle}
                />
              </View>

              <View style={styles.fieldGroup}>
                <Text style={[styles.label, { color: theme.textPrimary }]}>
                  Số điện thoại
                </Text>
                <View
                  style={[
                    styles.phoneRow,
                    {
                      backgroundColor: theme.isDark
                        ? theme.surfaceMuted
                        : colors.surface.cream,
                      borderColor: theme.border,
                    },
                  ]}
                >
                  <Ionicons
                    name="call-outline"
                    size={16}
                    color={theme.accent}
                  />
                  <TextInput
                    value={phoneNumber}
                    onChangeText={setPhoneNumber}
                    keyboardType="phone-pad"
                    placeholder="Nhập số điện thoại liên hệ"
                    placeholderTextColor={theme.textSecondary}
                    maxLength={20}
                    style={[styles.phoneInput, { color: theme.textPrimary }]}
                  />
                </View>
              </View>

              <View style={styles.fieldGroup}>
                <View style={styles.labelRow}>
                  <Text style={[styles.label, { color: theme.textPrimary }]}>
                    Tiểu sử ngắn
                  </Text>
                  <Text
                    style={[styles.counter, { color: theme.textSecondary }]}
                  >
                    {bio.length}/{BIO_MAX_LENGTH}
                  </Text>
                </View>
                <TextInput
                  value={bio}
                  onChangeText={setBio}
                  placeholder="Chia sẻ đôi nét về niềm đam mê làng nghề..."
                  placeholderTextColor={theme.textSecondary}
                  multiline
                  maxLength={BIO_MAX_LENGTH}
                  style={[inputStyle, styles.textArea]}
                />
              </View>

              <View
                style={[
                  styles.passwordSection,
                  { borderTopColor: theme.border },
                ]}
              >
                <View style={styles.labelRow}>
                  <Text
                    style={[styles.sectionLabel, { color: theme.textPrimary }]}
                  >
                    Đổi mật khẩu (tùy chọn)
                  </Text>
                  <Pressable onPress={() => setShowPasswords((v) => !v)}>
                    <Text style={[styles.togglePass, { color: theme.accent }]}>
                      {showPasswords ? 'Ẩn' : 'Hiện'}
                    </Text>
                  </Pressable>
                </View>

                <TextInput
                  value={currentPassword}
                  onChangeText={setCurrentPassword}
                  secureTextEntry={!showPasswords}
                  placeholder="Mật khẩu hiện tại"
                  placeholderTextColor={theme.textSecondary}
                  style={inputStyle}
                />
                <TextInput
                  value={newPassword}
                  onChangeText={setNewPassword}
                  secureTextEntry={!showPasswords}
                  placeholder="Mật khẩu mới (ít nhất 8 ký tự)"
                  placeholderTextColor={theme.textSecondary}
                  style={inputStyle}
                />
                <TextInput
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  secureTextEntry={!showPasswords}
                  placeholder="Xác nhận mật khẩu mới"
                  placeholderTextColor={theme.textSecondary}
                  style={inputStyle}
                />
              </View>

              {error ? <Text style={styles.errorText}>{error}</Text> : null}

              <View style={styles.actionsRow}>
                <SecondaryButton
                  label="Hủy"
                  onPress={onClose}
                  style={{ flex: 1 }}
                />
                <PrimaryButton
                  label={saving ? 'Đang lưu...' : 'Lưu thay đổi'}
                  onPress={handleSave}
                  disabled={saving || !hasChanges}
                  style={{ flex: 1 }}
                />
              </View>
            </ScrollView>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </HeritageMobileCanvas>
    </Modal>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, zIndex: 2 },
  flex: { flex: 1 },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: 6,
  },
  iconCircleBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconCircleSpacer: { width: 38, height: 38 },
  title: {
    fontSize: 19,
    fontWeight: '700',
    fontFamily: SERIF_FONT,
  },
  formScroll: {
    paddingHorizontal: 18,
    paddingTop: 6,
    paddingBottom: 42,
    gap: 13,
  },
  avatarSection: {
    alignItems: 'center',
    gap: 10,
    marginVertical: 4,
  },
  avatarBtn: { position: 'relative' },
  avatarImg: {
    width: 88,
    height: 88,
    borderRadius: 44,
    borderWidth: 2.5,
    borderColor: colors.brand.gold,
    backgroundColor: colors.surface.parchment,
  },
  avatarFallback: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: colors.surface.jadeTint,
    borderWidth: 2.5,
    borderColor: colors.brand.gold,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarFallbackText: {
    fontSize: 24,
    fontWeight: '700',
  },
  cameraBadge: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.brand.jadeGreen,
    borderWidth: 2,
    borderColor: colors.surface.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarActionRow: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
  },
  changePhotoBtn: {
    borderWidth: 1,
    borderRadius: radii.pill,
    paddingHorizontal: 16,
    paddingVertical: 7,
  },
  pickLink: {
    fontSize: 13,
    fontWeight: '600',
  },
  removeLink: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.semantic.error,
  },
  coverPreviewWrap: {
    height: 112,
    borderRadius: radii.lg,
    borderWidth: 1,
    overflow: 'hidden',
  },
  coverPreviewImg: {
    width: '100%',
    height: '100%',
  },
  fieldGroup: { gap: 6 },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
  },
  counter: { fontSize: 11.5 },
  input: {
    borderWidth: 1,
    borderRadius: radii.lg,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 14,
  },
  phoneRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderRadius: radii.lg,
    paddingHorizontal: 14,
  },
  phoneInput: {
    flex: 1,
    paddingVertical: 11,
    fontSize: 14,
  },
  textArea: {
    minHeight: 82,
    textAlignVertical: 'top',
  },
  passwordSection: {
    gap: 9,
    paddingTop: 10,
    borderTopWidth: 1,
  },
  sectionLabel: {
    fontSize: 13.5,
    fontWeight: '700',
  },
  togglePass: {
    fontSize: 13,
    fontWeight: '600',
  },
  errorText: {
    fontSize: 12.5,
    color: colors.semantic.error,
    fontWeight: '500',
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 6,
  },
});
