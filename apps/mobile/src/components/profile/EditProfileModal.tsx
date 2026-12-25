import React, { useState } from 'react';
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { colors, radii } from '@apex/shared';
import {
  PrimaryButton,
  SERIF_FONT,
  SOFT_SHADOW,
  SecondaryButton,
} from '@/components/ui';

export interface EditProfileValues {
  name: string;
  email: string;
  phone_number: string;
  bio: string;
  avatar_url: string;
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
  initialInitials: string;
  onClose: () => void;
  onSave: (values: EditProfileValues) => Promise<void> | void;
}

const BIO_MAX_LENGTH = 300;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function EditProfileModal({
  visible,
  initialName,
  initialEmail,
  initialPhone,
  initialBio,
  initialAvatarUrl,
  initialInitials,
  onClose,
  onSave,
}: EditProfileModalProps) {
  const [name, setName] = useState(initialName);
  const [email, setEmail] = useState(initialEmail);
  const [phoneNumber, setPhoneNumber] = useState(initialPhone);
  const [bio, setBio] = useState(initialBio);
  const [avatarUrl, setAvatarUrl] = useState(initialAvatarUrl);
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
  const wantsPasswordChange = Boolean(
    currentPassword || newPassword || confirmPassword
  );
  const hasChanges =
    trimmedName !== initialName.trim() ||
    trimmedEmail !== initialEmail.trim().toLowerCase() ||
    trimmedPhone !== initialPhone.trim() ||
    trimmedBio !== initialBio.trim() ||
    trimmedAvatar !== initialAvatarUrl.trim() ||
    wantsPasswordChange;

  const handlePickAvatar = async () => {
    try {
      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        setError('Vui lòng cấp quyền truy cập thư viện ảnh để đổi ảnh đại diện.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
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
      setAvatarUrl(nextUri);
    } catch {
      setError('Không thể mở thư viện ảnh trên thiết bị.');
    }
  };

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
        ...(wantsPasswordChange
          ? { currentPassword, newPassword }
          : {}),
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

  return (
    <Modal
      transparent
      visible={visible}
      animationType="fade"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.backdrop}
      >
        <View style={[styles.card, SOFT_SHADOW]}>
          <View style={styles.headerRow}>
            <Text style={styles.title}>Chỉnh sửa hồ sơ</Text>
            <Pressable onPress={onClose} hitSlop={8}>
              <Ionicons
                name="close"
                size={22}
                color={colors.text.secondary}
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
                  <View style={styles.avatarFallback}>
                    <Text style={styles.avatarFallbackText}>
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
                <Pressable onPress={handlePickAvatar}>
                  <Text style={styles.pickLink}>Chọn ảnh từ điện thoại</Text>
                </Pressable>
                {trimmedAvatar ? (
                  <Pressable onPress={() => setAvatarUrl('')}>
                    <Text style={styles.removeLink}>Xóa ảnh</Text>
                  </Pressable>
                ) : null}
              </View>
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Tên hiển thị *</Text>
              <TextInput
                value={name}
                onChangeText={setName}
                placeholder="Nhập tên hiển thị"
                placeholderTextColor={colors.text.secondary}
                maxLength={80}
                style={styles.input}
              />
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Email *</Text>
              <TextInput
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                placeholder="email@domain.vn"
                placeholderTextColor={colors.text.secondary}
                style={styles.input}
              />
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Số điện thoại</Text>
              <TextInput
                value={phoneNumber}
                onChangeText={setPhoneNumber}
                keyboardType="phone-pad"
                placeholder="Nhập số điện thoại liên hệ"
                placeholderTextColor={colors.text.secondary}
                maxLength={20}
                style={styles.input}
              />
            </View>

            <View style={styles.fieldGroup}>
              <View style={styles.labelRow}>
                <Text style={styles.label}>Tiểu sử ngắn</Text>
                <Text style={styles.counter}>
                  {bio.length}/{BIO_MAX_LENGTH}
                </Text>
              </View>
              <TextInput
                value={bio}
                onChangeText={setBio}
                placeholder="Chia sẻ đôi nét về niềm đam mê làng nghề..."
                placeholderTextColor={colors.text.secondary}
                multiline
                maxLength={BIO_MAX_LENGTH}
                style={[styles.input, styles.textArea]}
              />
            </View>

            <View style={styles.passwordSection}>
              <View style={styles.labelRow}>
                <Text style={styles.sectionLabel}>Đổi mật khẩu (tùy chọn)</Text>
                <Pressable onPress={() => setShowPasswords((v) => !v)}>
                  <Text style={styles.pickLink}>
                    {showPasswords ? 'Ẩn' : 'Hiện'}
                  </Text>
                </Pressable>
              </View>

              <TextInput
                value={currentPassword}
                onChangeText={setCurrentPassword}
                secureTextEntry={!showPasswords}
                placeholder="Mật khẩu hiện tại"
                placeholderTextColor={colors.text.secondary}
                style={styles.input}
              />
              <TextInput
                value={newPassword}
                onChangeText={setNewPassword}
                secureTextEntry={!showPasswords}
                placeholder="Mật khẩu mới (ít nhất 8 ký tự)"
                placeholderTextColor={colors.text.secondary}
                style={styles.input}
              />
              <TextInput
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                secureTextEntry={!showPasswords}
                placeholder="Xác nhận mật khẩu mới"
                placeholderTextColor={colors.text.secondary}
                style={styles.input}
              />
            </View>
          </ScrollView>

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
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(24, 63, 50, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 18,
  },
  card: {
    width: '100%',
    maxWidth: 400,
    maxHeight: '88%',
    backgroundColor: colors.surface.white,
    borderRadius: radii.xl,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    padding: 20,
    gap: 12,
  },
  formScroll: {
    gap: 12,
    paddingBottom: 4,
  },
  passwordSection: {
    gap: 8,
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: colors.border.subtle,
  },
  sectionLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.brand.deepGreen,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontSize: 19,
    fontWeight: '700',
    color: colors.brand.deepGreen,
    fontFamily: SERIF_FONT,
  },
  avatarSection: {
    alignItems: 'center',
    gap: 8,
    marginVertical: 4,
  },
  avatarBtn: {
    position: 'relative',
  },
  avatarImg: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 2,
    borderColor: colors.brand.gold,
    backgroundColor: colors.surface.parchment,
  },
  avatarFallback: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.surface.jadeTint,
    borderWidth: 2,
    borderColor: colors.brand.gold,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarFallbackText: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.brand.deepGreen,
  },
  cameraBadge: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: colors.brand.jadeGreen,
    borderWidth: 2,
    borderColor: colors.surface.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarActionRow: {
    flexDirection: 'row',
    gap: 14,
    alignItems: 'center',
  },
  pickLink: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.brand.jadeGreen,
  },
  removeLink: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.semantic.error,
  },
  fieldGroup: {
    gap: 6,
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.brand.deepGreen,
  },
  counter: {
    fontSize: 11.5,
    color: colors.text.secondary,
  },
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
  textArea: {
    minHeight: 78,
    textAlignVertical: 'top',
  },
  errorText: {
    fontSize: 12.5,
    color: colors.semantic.error,
    fontWeight: '500',
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
});
