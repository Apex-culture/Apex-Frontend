import React, { useEffect, useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, radii } from '@apex/shared';
import {
  ApexHeader,
  GoldTagBadge,
  HeritageScreen,
  PrimaryButton,
  SERIF_FONT,
  SOFT_SHADOW,
} from '@/components/ui';
import {
  UserService,
  type PersonalProfileData,
} from '@/services/api/user.service';
import { isAppApiError } from '@/services/http/apiError';
import { safeBack } from '@/utils/navigation';

const PHONE_REGEX = /^[0-9\s+()-]{9,15}$/;

interface ProofDocument {
  name: string;
  sizeLabel: string;
  uri?: string;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function ArtisanVerificationScreen() {
  const router = useRouter();
  const [profile, setProfile] = useState<PersonalProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [phoneNumber, setPhoneNumber] = useState('');
  const [craftVillageType, setCraftVillageType] = useState('');
  const [artisanTitle, setArtisanTitle] = useState('');
  const [workshopAddress, setWorkshopAddress] = useState('');
  const [businessLicenseNumber, setBusinessLicenseNumber] = useState('');
  const [proofDoc, setProofDoc] = useState<ProofDocument | null>(null);

  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    UserService.getMyProfile()
      .then((data) => {
        if (!active) return;
        setProfile(data);
        setPhoneNumber(data.phoneNumber ?? '');
        setCraftVillageType(data.artisanProfile?.craftName ?? '');
        setWorkshopAddress(data.artisanProfile?.workshopAddress ?? '');
        setBusinessLicenseNumber(
          data.artisanProfile?.businessLicenseNumber ?? ''
        );
        if (data.artisanProfile?.businessLicenseUrl) {
          setProofDoc({
            name: data.artisanProfile.businessLicenseUrl,
            sizeLabel: 'Đã đính kèm',
          });
        }
      })
      .catch((err) => {
        if (!active) return;
        setError(
          isAppApiError(err)
            ? err.message
            : 'Không thể tải trạng thái xác thực Nghệ nhân.'
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handlePickProof = () => {
    setError(null);
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = 'image/*,.pdf';
      input.onchange = () => {
        const file = input.files?.[0];
        if (!file) return;
        const objectUrl = file.type.startsWith('image/')
          ? URL.createObjectURL(file)
          : undefined;
        setProofDoc({
          name: file.name,
          sizeLabel: formatBytes(file.size),
          uri: objectUrl,
        });
      };
      input.click();
      return;
    }
    setProofDoc({
      name: 'giay-phep-ho-kinh-doanh-nghe-nhan.jpg',
      sizeLabel: '1.2 MB',
    });
  };

  const handleSubmit = async () => {
    if (!PHONE_REGEX.test(phoneNumber.trim())) {
      setError('Vui lòng nhập số điện thoại hợp lệ.');
      return;
    }
    if (craftVillageType.trim().length < 2) {
      setError('Vui lòng nhập loại hình nghề & làng nghề của bạn.');
      return;
    }
    if (!proofDoc) {
      setError(
        'Vui lòng tải lên Giấy đăng ký hộ kinh doanh hoặc minh chứng xưởng nghề.'
      );
      return;
    }

    setError(null);
    setSuccessMsg(null);
    setSubmitting(true);
    try {
      const updated = await UserService.requestArtisanVerification({
        phoneNumber: phoneNumber.trim(),
        craftVillageType: craftVillageType.trim(),
        artisanTitle: artisanTitle.trim() || undefined,
        workshopAddress: workshopAddress.trim() || undefined,
        businessLicenseNumber: businessLicenseNumber.trim() || undefined,
        businessLicenseUrl: proofDoc.name,
      });
      setProfile(updated);
      setSuccessMsg(
        'Đã gửi yêu cầu cấp tick Nghệ nhân! Hồ sơ đang chờ Admin xét duyệt.'
      );
    } catch (err) {
      setError(
        isAppApiError(err)
          ? err.message
          : 'Không thể gửi yêu cầu xác thực. Vui lòng thử lại.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const tickStatus =
    profile?.artisanTickStatus ??
    profile?.artisanProfile?.verificationStatus ??
    null;
  const isApproved =
    Boolean(profile?.isVerifiedArtisan) || tickStatus === 'APPROVED';
  const isPending = !isApproved && tickStatus === 'PENDING';
  const isRejected = !isApproved && tickStatus === 'REJECTED';

  return (
    <HeritageScreen
      showTopClouds
      showBottomWave
      uiState={loading ? 'loading' : 'loaded'}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ApexHeader
          title="Xác thực tick Nghệ nhân"
          onBack={() => safeBack(router, '/(tabs)/profile')}
        />

        {isApproved ? (
          <View style={[styles.statusCard, styles.approvedCard, SOFT_SHADOW]}>
            <Ionicons
              name="checkmark-circle"
              size={44}
              color={colors.brand.jadeGreen}
            />
            <Text style={styles.statusTitle}>Đã được duyệt tick Nghệ nhân</Text>
            <GoldTagBadge
              label={profile?.artisanLabel || 'Nghệ nhân xác thực'}
              icon="shield-checkmark"
            />
            <Text style={styles.statusDesc}>
              Tài khoản của bạn đã hiển thị dấu tick xác thực Nghệ nhân trên hồ
              sơ và bài viết cộng đồng.
            </Text>
            <PrimaryButton
              label="Quay lại hồ sơ"
              onPress={() => router.replace('/(tabs)/profile')}
              style={{ width: '100%', marginTop: 8 }}
            />
          </View>
        ) : (
          <View style={styles.content}>
            {isPending && (
              <View style={[styles.banner, styles.pendingBanner]}>
                <Ionicons
                  name="time-outline"
                  size={20}
                  color={colors.brand.brown}
                />
                <Text style={styles.bannerText}>
                  Hồ sơ của bạn đang <Text style={styles.bold}>chờ Admin duyệt</Text>.
                  Khi được duyệt, dấu tick Nghệ nhân sẽ tự động hiển thị cạnh
                  tên bạn. Bạn vẫn có thể cập nhật lại thông tin bên dưới nếu
                  cần.
                </Text>
              </View>
            )}

            {isRejected && (
              <View style={[styles.banner, styles.rejectedBanner]}>
                <Ionicons
                  name="alert-circle-outline"
                  size={20}
                  color={colors.semantic.error}
                />
                <Text style={[styles.bannerText, { color: colors.semantic.error }]}>
                  Yêu cầu trước chưa được duyệt.
                  {profile?.artisanProfile?.rejectionReason
                    ? ` Lý do: ${profile.artisanProfile.rejectionReason}`
                    : ' Vui lòng bổ sung minh chứng và gửi lại.'}
                </Text>
              </View>
            )}

            <View style={[styles.formCard, SOFT_SHADOW]}>
              <Text style={styles.cardHeading}>
                Gửi hồ sơ xét duyệt Nghệ nhân
              </Text>
              <Text style={styles.cardSub}>
                Hệ thống giữ nguyên 1 vai trò người dùng duy nhất. Khi Admin xác
                nhận hồ sơ, tài khoản của bạn sẽ được gắn tick xanh/vàng Nghệ
                nhân.
              </Text>

              <View style={styles.field}>
                <Text style={styles.label}>Số điện thoại liên hệ</Text>
                <TextInput
                  value={phoneNumber}
                  onChangeText={setPhoneNumber}
                  placeholder="0905 412 868"
                  placeholderTextColor={colors.text.secondary}
                  keyboardType="phone-pad"
                  style={styles.input}
                />
              </View>

              <View style={styles.field}>
                <Text style={styles.label}>Loại hình nghề & Làng nghề</Text>
                <TextInput
                  value={craftVillageType}
                  onChangeText={setCraftVillageType}
                  placeholder="VD: Nghề Gốm — Làng gốm Thanh Hà (Quảng Nam)"
                  placeholderTextColor={colors.text.secondary}
                  style={styles.input}
                />
              </View>

              <View style={styles.field}>
                <Text style={styles.label}>
                  Chức danh / Nghệ nhân chuyên môn (tùy chọn)
                </Text>
                <TextInput
                  value={artisanTitle}
                  onChangeText={setArtisanTitle}
                  placeholder="VD: Nghệ nhân làm gốm"
                  placeholderTextColor={colors.text.secondary}
                  style={styles.input}
                />
              </View>

              <View style={styles.field}>
                <Text style={styles.label}>Địa chỉ xưởng nghề (tùy chọn)</Text>
                <TextInput
                  value={workshopAddress}
                  onChangeText={setWorkshopAddress}
                  placeholder="Khối 5, phường Thanh Hà, Hội An"
                  placeholderTextColor={colors.text.secondary}
                  style={styles.input}
                />
              </View>

              <View style={styles.field}>
                <Text style={styles.label}>
                  Số giấy phép hộ kinh doanh (tùy chọn)
                </Text>
                <TextInput
                  value={businessLicenseNumber}
                  onChangeText={setBusinessLicenseNumber}
                  placeholder="GPKD-QN-2026-001"
                  placeholderTextColor={colors.text.secondary}
                  style={styles.input}
                />
              </View>

              <View style={styles.field}>
                <Text style={styles.label}>
                  Ảnh giấy phép / Minh chứng xưởng nghề
                </Text>
                <Pressable onPress={handlePickProof} style={styles.proofBox}>
                  {proofDoc?.uri ? (
                    <Image
                      source={{ uri: proofDoc.uri }}
                      style={styles.proofThumb}
                    />
                  ) : (
                    <View style={styles.proofIconCircle}>
                      <Ionicons
                        name="cloud-upload-outline"
                        size={20}
                        color={colors.brand.jadeGreen}
                      />
                    </View>
                  )}
                  <View style={{ flex: 1, minWidth: 0 }}>
                    <Text style={styles.proofTitle} numberOfLines={1}>
                      {proofDoc ? proofDoc.name : 'Chọn ảnh minh chứng'}
                    </Text>
                    <Text style={styles.proofSub}>
                      {proofDoc
                        ? proofDoc.sizeLabel
                        : 'Hỗ trợ JPG, PNG hoặc PDF (tối đa 5 MB)'}
                    </Text>
                  </View>
                  <Text style={styles.proofAction}>
                    {proofDoc ? 'Thay' : 'Tải lên'}
                  </Text>
                </Pressable>
              </View>

              {error && <Text style={styles.errorText}>{error}</Text>}
              {successMsg && <Text style={styles.successText}>{successMsg}</Text>}

              <PrimaryButton
                label={
                  isPending
                    ? 'Cập nhật hồ sơ chờ duyệt'
                    : isRejected
                      ? 'Gửi lại yêu cầu xét duyệt'
                      : 'Gửi yêu cầu cấp tick Nghệ nhân'
                }
                loading={submitting}
                onPress={() => void handleSubmit()}
                style={{ width: '100%', marginTop: 4 }}
              />
            </View>
          </View>
        )}
      </KeyboardAvoidingView>
    </HeritageScreen>
  );
}

const styles = StyleSheet.create({
  content: { gap: 14, paddingBottom: 24 },
  statusCard: {
    backgroundColor: colors.surface.white,
    borderRadius: radii.xl,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    padding: 24,
    alignItems: 'center',
    gap: 10,
    marginTop: 12,
  },
  approvedCard: {
    borderColor: colors.brand.gold,
  },
  statusTitle: {
    fontSize: 20,
    fontWeight: '700',
    fontFamily: SERIF_FONT,
    color: colors.brand.deepGreen,
    textAlign: 'center',
  },
  statusDesc: {
    fontSize: 14.5,
    lineHeight: 21,
    color: colors.text.secondary,
    textAlign: 'center',
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    borderRadius: radii.lg,
    padding: 13,
    borderWidth: 1,
  },
  pendingBanner: {
    backgroundColor: colors.brand.goldSoft,
    borderColor: colors.brand.gold,
  },
  rejectedBanner: {
    backgroundColor: colors.semantic.errorBg,
    borderColor: 'rgba(192, 57, 43, 0.35)',
  },
  bannerText: {
    flex: 1,
    fontSize: 13.5,
    lineHeight: 19,
    color: colors.brand.deepGreen,
  },
  bold: { fontWeight: '700' },
  formCard: {
    backgroundColor: colors.surface.white,
    borderRadius: radii.xl,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    padding: 18,
    gap: 13,
  },
  cardHeading: {
    fontSize: 19,
    fontWeight: '700',
    fontFamily: SERIF_FONT,
    color: colors.brand.deepGreen,
  },
  cardSub: {
    fontSize: 13.5,
    lineHeight: 19,
    color: colors.text.secondary,
  },
  field: { gap: 6 },
  label: {
    fontSize: 13.5,
    fontWeight: '600',
    color: colors.brand.deepGreen,
  },
  input: {
    height: 48,
    backgroundColor: '#F8F4E8',
    borderWidth: 1.5,
    borderColor: colors.border.subtle,
    borderRadius: 14,
    paddingHorizontal: 14,
    fontSize: 15,
    color: colors.text.primary,
  },
  proofBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.brand.gold,
    backgroundColor: '#F8F4E8',
    borderRadius: 14,
    padding: 12,
  },
  proofThumb: { width: 42, height: 42, borderRadius: 8 },
  proofIconCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: colors.surface.jadeTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  proofTitle: {
    fontSize: 13.5,
    fontWeight: '600',
    color: colors.brand.deepGreen,
  },
  proofSub: { fontSize: 12, color: colors.text.secondary },
  proofAction: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.brand.jadeGreen,
  },
  errorText: { fontSize: 13.5, color: colors.semantic.error, fontWeight: '600' },
  successText: {
    fontSize: 13.5,
    color: colors.brand.jadeGreen,
    fontWeight: '600',
  },
});
