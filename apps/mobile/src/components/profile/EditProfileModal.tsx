import React, { useState } from 'react';
import {
  Alert,
  Image,
  Modal,
  Platform,
  Pressable,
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

interface EditProfileModalProps {
  visible: boolean;
  initialName: string;
  initialBio: string;
  initialAvatarUrl: string;
  initialInitials: string;
  onClose: () => void;
  onSave: (values: {
    name: string;
    bio: string;
    avatar_url: string;
  }) => Promise<void> | void;
}

const BIO_MAX_LENGTH = 300;

export function EditProfileModal({
  visible,
  initialName,
  initialBio,
  initialAvatarUrl,
  initialInitials,
  onClose,
  onSave,
}: EditProfileModalProps) {
  const [name, setName] = useState(initialName);
  const [bio, setBio] = useState(initialBio);
  const [avatarUrl, setAvatarUrl] = useState(initialAvatarUrl);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const trimmedName = name.trim();
  const trimmedBio = bio.trim();
  const trimmedAvatar = avatarUrl.trim();
  const hasChanges =
    trimmedName !== initialName.trim() ||
    trimmedBio !== initialBio.trim() ||
    trimmedAvatar !== initialAvatarUrl.trim();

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
        quality: 0.6,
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
    if (trimmedBio.length > BIO_MAX_LENGTH) {
      setError(`Tiểu sử ngắn tối đa ${BIO_MAX_LENGTH} ký tự.`);
      return;
    }

    setError(null);
    setSaving(true);
    try {
      await onSave({
        name: trimmedName,
        bio: trimmedBio,
        avatar_url: trimmedAvatar,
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
      <View style={styles.backdrop}>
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
      </View>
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
    maxWidth: 380,
    backgroundColor: colors.surface.white,
    borderRadius: radii.xl,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    padding: 20,
    gap: 12,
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
