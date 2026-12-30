import React, { useEffect, useState } from 'react';
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import {
  colors,
  radii,
  type ArtisanProofType,
  type Village,
} from '@apex/shared';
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
import { VillageService } from '@/services/api/village.service';
import { isAppApiError } from '@/services/http/apiError';
import { safeBack } from '@/utils/navigation';

const PHONE_REGEX = /^[0-9\s+()-]{9,15}$/;

interface ProofDocument {
  name: string;
  sizeLabel: string;
  uri?: string;
  uploadedUrl?: string;
  mimeType?: string;
  webFile?: File;
}

const PROOF_TYPE_OPTIONS: Array<{
  value: ArtisanProofType;
  label: string;
  hint: string;
  icon: keyof typeof Ionicons.glyphMap;
}> = [
  {
    value: 'WORKSHOP_PHOTO',
    label: 'Ảnh xưởng + SĐT',
    hint: 'Phù hợp nghệ nhân gia đình không có GPKD',
    icon: 'camera-outline',
  },
  {
    value: 'CERTIFICATE',
    label: 'Chứng nhận nghề',
    hint: 'Bằng khen, chứng nhận nghệ nhân địa phương',
    icon: 'ribbon-outline',
  },
  {
    value: 'BUSINESS_LICENSE',
    label: 'Giấy ĐKKD',
    hint: 'Giấy đăng ký hộ kinh doanh / xưởng nghề',
    icon: 'document-text-outline',
  },
];

function getProofTypeLabel(type?: ArtisanProofType): string {
  return (
    PROOF_TYPE_OPTIONS.find((item) => item.value === type)?.label ??
    'Ảnh xưởng + SĐT'
  );
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function ArtisanVerificationScreen() {
  const router = useRouter();
  const [profile, setProfile] = useState<PersonalProfileData | null>(null);
  const [villages, setVillages] = useState<Village[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [withdrawing, setWithdrawing] = useState(false);

  const [phoneNumber, setPhoneNumber] = useState('');
  const [selectedVillageId, setSelectedVillageId] = useState<string | null>(
    null
  );
  const [proposingNewVillage, setProposingNewVillage] = useState(false);
  const [craftVillageType, setCraftVillageType] = useState('');
  const [artisanTitle, setArtisanTitle] = useState('');
  const [yearsOfExperience, setYearsOfExperience] = useState('');
  const [workshopAddress, setWorkshopAddress] = useState('');
  const [proofType, setProofType] =
    useState<ArtisanProofType>('WORKSHOP_PHOTO');
  const [businessLicenseNumber, setBusinessLicenseNumber] = useState('');
  const [proofDoc, setProofDoc] = useState<ProofDocument | null>(null);

  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const hydrateFromProfile = (data: PersonalProfileData) => {
    setProfile(data);
    setPhoneNumber(data.phoneNumber ?? '');
    setArtisanTitle(data.artisanLabel ?? '');
    const ap = data.artisanProfile;
    if (ap) {
      setCraftVillageType(ap.craftName ?? '');
      setSelectedVillageId(ap.craftVillageId ?? null);
      setProposingNewVillage(!ap.craftVillageId && Boolean(ap.craftName));
      setYearsOfExperience(
        typeof ap.yearsOfExperience === 'number'
          ? String(ap.yearsOfExperience)
          : ''
      );
      setWorkshopAddress(ap.workshopAddress ?? '');
      setProofType(ap.proofType ?? 'WORKSHOP_PHOTO');
      setBusinessLicenseNumber(ap.businessLicenseNumber ?? '');
      if (ap.businessLicenseUrl) {
        const isRemoteUrl =
          ap.businessLicenseUrl.startsWith('http://') ||
          ap.businessLicenseUrl.startsWith('https://');
        setProofDoc({
          name: isRemoteUrl
            ? ap.businessLicenseUrl.split('/').pop() || 'minh-chung'
            : ap.businessLicenseUrl,
          sizeLabel: isRemoteUrl ? 'Đã lưu trên máy chủ' : 'Đã đính kèm',
          uri: isRemoteUrl ? ap.businessLicenseUrl : undefined,
          uploadedUrl: ap.businessLicenseUrl,
        });
      }
    }
  };

  useEffect(() => {
    let active = true;
    Promise.all([
      UserService.getMyProfile(),
      VillageService.getApprovedMapVillages().catch(() => [] as Village[]),
    ])
      .then(([data, villageList]) => {
        if (!active) return;
        setVillages(villageList);
        hydrateFromProfile(data);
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

  const handleSelectVillage = (village: Village) => {
    setError(null);
    setProposingNewVillage(false);
    setSelectedVillageId(village.id);
    setCraftVillageType(`${village.name} (${village.province})`);
  };

  const handleToggleProposeNew = () => {
    setError(null);
    setProposingNewVillage(true);
    setSelectedVillageId(null);
    setCraftVillageType('');
  };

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
          mimeType: file.type || 'image/jpeg',
          webFile: file,
        });
      };
      input.click();
      return;
    }
    const fallbackName =
      proofType === 'CERTIFICATE'
        ? 'chung-nhan-nghe-nhan.jpg'
        : proofType === 'BUSINESS_LICENSE'
          ? 'giay-dkkd-ho-nghe.jpg'
          : 'anh-xuong-nghe-gia-dinh.jpg';
    setProofDoc({
      name: fallbackName,
      sizeLabel: '1.2 MB',
    });
  };

  const handleSubmit = async () => {
    if (!PHONE_REGEX.test(phoneNumber.trim())) {
      setError('Vui lòng nhập số điện thoại liên hệ hợp lệ.');
      return;
    }
    if (craftVillageType.trim().length < 2) {
      setError('Vui lòng chọn làng nghề hoặc đề xuất làng nghề mới.');
      return;
    }
    const trimmedYears = yearsOfExperience.trim();
    const parsedYears =
      trimmedYears.length > 0 ? Number.parseInt(trimmedYears, 10) : undefined;
    if (
      trimmedYears.length > 0 &&
      (Number.isNaN(parsedYears) ||
        (parsedYears as number) < 0 ||
        (parsedYears as number) > 100)
    ) {
      setError('Số năm làm nghề không hợp lệ (0–100).');
      return;
    }
    if (!proofDoc) {
      setError('Vui lòng tải lên tệp minh chứng tương ứng.');
      return;
    }

    setError(null);
    setSuccessMsg(null);
    setSubmitting(true);
    try {
      let proofUrl = proofDoc.uploadedUrl ?? proofDoc.name;
      if (!proofDoc.uploadedUrl && (proofDoc.webFile || proofDoc.uri)) {
        const uploaded = await UserService.uploadFile(
          {
            uri: proofDoc.uri ?? '',
            name: proofDoc.name,
            mimeType: proofDoc.mimeType ?? 'image/jpeg',
            webFile: proofDoc.webFile,
          },
          'artisan-proofs'
        );
        proofUrl = uploaded.url;
      }

      const updated = await UserService.requestArtisanVerification({
        phoneNumber: phoneNumber.trim(),
        craftVillageType: craftVillageType.trim(),
        craftVillageId: selectedVillageId ?? undefined,
        artisanTitle: artisanTitle.trim() || undefined,
        yearsOfExperience: parsedYears,
        proofType,
        workshopAddress: workshopAddress.trim() || undefined,
        businessLicenseNumber:
          proofType === 'BUSINESS_LICENSE'
            ? businessLicenseNumber.trim() || undefined
            : undefined,
        businessLicenseUrl: proofUrl,
      });
      hydrateFromProfile(updated);
      setSuccessMsg(
        'Đã gửi yêu cầu cấp tick Nghệ nhân! Hồ sơ đã được khóa để Admin xét duyệt.'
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

  const executeWithdraw = async () => {
    setError(null);
    setSuccessMsg(null);
    setWithdrawing(true);
    try {
      const updated = await UserService.withdrawArtisanVerification();
      hydrateFromProfile(updated);
      setSuccessMsg(
        'Đã rút lại yêu cầu. Bạn có thể chỉnh sửa thông tin và gửi lại bất cứ lúc nào.'
      );
    } catch (err) {
      setError(
        isAppApiError(err)
          ? err.message
          : 'Không thể rút lại yêu cầu. Vui lòng thử lại.'
      );
    } finally {
      setWithdrawing(false);
    }
  };

  const handleWithdraw = () => {
    if (Platform.OS === 'web') {
      void executeWithdraw();
      return;
    }
    Alert.alert(
      'Rút lại yêu cầu xét duyệt?',
      'Hồ sơ hiện tại sẽ được mở khóa để bạn chỉnh sửa và gửi lại sau.',
      [
        { text: 'Hủy', style: 'cancel' },
        {
          text: 'Rút lại',
          style: 'destructive',
          onPress: () => void executeWithdraw(),
        },
      ]
    );
  };

  const tickStatus =
    profile?.artisanTickStatus ??
    profile?.artisanProfile?.verificationStatus ??
    null;
  const isApproved =
    Boolean(profile?.isVerifiedArtisan) || tickStatus === 'APPROVED';
  const isPending = !isApproved && tickStatus === 'PENDING';
  const isRejected = !isApproved && tickStatus === 'REJECTED';

  const currentProofMeta = PROOF_TYPE_OPTIONS.find(
    (item) => item.value === proofType
  );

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
          title="Đăng ký tick Nghệ nhân"
          onBack={() => safeBack(router, '/(tabs)/profile')}
        />

        {isApproved ? (
          <View style={[styles.statusCard, styles.approvedCard, SOFT_SHADOW]}>
            <Ionicons
              name="checkmark-circle"
              size={48}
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
        ) : isPending ? (
          <View style={styles.content}>
            <View style={[styles.stepperCard, SOFT_SHADOW]}>
              <View style={styles.pendingPill}>
                <Ionicons
                  name="time-outline"
                  size={14}
                  color={colors.brand.deepGreen}
                />
                <Text style={styles.pendingPillText}>
                  Đang chờ duyệt · Đã khóa chỉnh sửa
                </Text>
              </View>

              <Text style={styles.cardHeading}>Tiến độ xét duyệt hồ sơ</Text>
              <Text style={styles.cardSub}>
                Hồ sơ của bạn đã được khóa để tránh lệch dữ liệu trong lúc Admin
                đang thẩm định minh chứng.
              </Text>

              <View style={styles.stepperList}>
                {/* Step 1 */}
                <View style={styles.stepRow}>
                  <View style={styles.stepIndicatorCol}>
                    <View style={[styles.stepDot, styles.stepDotDone]}>
                      <Ionicons
                        name="checkmark"
                        size={14}
                        color={colors.text.onPrimary}
                      />
                    </View>
                    <View style={[styles.stepLine, styles.stepLineDone]} />
                  </View>
                  <View style={styles.stepTextCol}>
                    <Text style={styles.stepTitle}>Đã tiếp nhận hồ sơ</Text>
                    <Text style={styles.stepDesc}>
                      Thông tin làng nghề và minh chứng đã được lưu trên hệ
                      thống.
                    </Text>
                  </View>
                </View>

                {/* Step 2 */}
                <View style={styles.stepRow}>
                  <View style={styles.stepIndicatorCol}>
                    <View style={[styles.stepDot, styles.stepDotActive]}>
                      <Ionicons
                        name="search-outline"
                        size={13}
                        color={colors.brand.deepGreen}
                      />
                    </View>
                    <View style={styles.stepLine} />
                  </View>
                  <View style={styles.stepTextCol}>
                    <Text style={styles.stepTitle}>
                      Admin đang kiểm tra minh chứng
                    </Text>
                    <Text style={styles.stepDesc}>
                      Quản trị viên sẽ xác minh làng nghề và liên hệ SĐT nếu
                      cần.
                    </Text>
                  </View>
                </View>

                {/* Step 3 */}
                <View style={styles.stepRow}>
                  <View style={styles.stepIndicatorCol}>
                    <View style={[styles.stepDot, styles.stepDotIdle]}>
                      <Ionicons
                        name="shield-checkmark-outline"
                        size={13}
                        color={colors.text.secondary}
                      />
                    </View>
                  </View>
                  <View style={styles.stepTextCol}>
                    <Text style={[styles.stepTitle, styles.stepTitleMuted]}>
                      Cấp dấu tick Nghệ nhân
                    </Text>
                    <Text style={styles.stepDesc}>
                      Huy hiệu uy tín sẽ tự động hiển thị cạnh tên bạn.
                    </Text>
                  </View>
                </View>
              </View>

              <View style={styles.summaryBox}>
                <Text style={styles.summaryHeading}>Thông tin đã gửi</Text>
                <SummaryRow label="Số điện thoại" value={phoneNumber || '—'} />
                <SummaryRow
                  label="Làng nghề"
                  value={
                    profile?.artisanProfile?.craftVillage?.name ??
                    craftVillageType ??
                    '—'
                  }
                />
                {yearsOfExperience ? (
                  <SummaryRow
                    label="Thâm niên"
                    value={`${yearsOfExperience} năm`}
                  />
                ) : null}
                <SummaryRow
                  label="Loại minh chứng"
                  value={getProofTypeLabel(proofType)}
                />
                <SummaryRow
                  label="Tệp đính kèm"
                  value={proofDoc?.name ?? '—'}
                />
              </View>

              {error && <Text style={styles.errorText}>{error}</Text>}
              {successMsg && (
                <Text style={styles.successText}>{successMsg}</Text>
              )}

              <Pressable
                onPress={handleWithdraw}
                disabled={withdrawing}
                style={({ pressed }) => [
                  styles.withdrawBtn,
                  pressed && { opacity: 0.75 },
                ]}
              >
                <Ionicons
                  name="arrow-undo-outline"
                  size={16}
                  color={colors.semantic.error}
                />
                <Text style={styles.withdrawBtnText}>
                  {withdrawing ? 'Đang rút lại...' : 'Rút lại yêu cầu'}
                </Text>
              </Pressable>
            </View>
          </View>
        ) : (
          <View style={styles.content}>
            {isRejected && (
              <View style={[styles.banner, styles.rejectedBanner]}>
                <Ionicons
                  name="alert-circle-outline"
                  size={20}
                  color={colors.semantic.error}
                />
                <Text
                  style={[styles.bannerText, { color: colors.semantic.error }]}
                >
                  Yêu cầu trước chưa được duyệt.
                  {profile?.artisanProfile?.rejectionReason
                    ? ` Lý do: ${profile.artisanProfile.rejectionReason}`
                    : ' Vui lòng bổ sung minh chứng và gửi lại.'}
                </Text>
              </View>
            )}

            <View style={[styles.formCard, SOFT_SHADOW]}>
              <Text style={styles.cardHeading}>
                Gửi hồ sơ xác thực Nghệ nhân
              </Text>
              <Text style={styles.cardSub}>
                Tài khoản vẫn giữ nguyên 1 vai trò duy nhất. Không bắt buộc giấy
                phép hộ kinh doanh — bạn có thể gửi ảnh xưởng nghề hoặc chứng
                nhận địa phương.
              </Text>

              {/* Village Selector */}
              <View style={styles.field}>
                <Text style={styles.label}>Làng nghề gắn bó *</Text>
                {villages.length > 0 && (
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.chipRow}
                  >
                    {villages.map((v) => {
                      const active =
                        !proposingNewVillage && selectedVillageId === v.id;
                      return (
                        <Pressable
                          key={v.id}
                          onPress={() => handleSelectVillage(v)}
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
                            {v.name}
                          </Text>
                        </Pressable>
                      );
                    })}
                    <Pressable
                      onPress={handleToggleProposeNew}
                      style={[
                        styles.villageChip,
                        styles.proposeChip,
                        proposingNewVillage && styles.proposeChipActive,
                      ]}
                    >
                      <Ionicons
                        name="add-circle-outline"
                        size={14}
                        color={colors.brand.deepGreen}
                      />
                      <Text style={styles.proposeChipText}>
                        Đề xuất làng nghề mới
                      </Text>
                    </Pressable>
                  </ScrollView>
                )}

                {proposingNewVillage || villages.length === 0 ? (
                  <TextInput
                    value={craftVillageType}
                    onChangeText={setCraftVillageType}
                    placeholder="VD: Làng gốm Thanh Hà (Quảng Nam)"
                    placeholderTextColor={colors.text.secondary}
                    style={styles.input}
                  />
                ) : selectedVillageId ? (
                  <View style={styles.selectedVillageNote}>
                    <Ionicons
                      name="location-outline"
                      size={15}
                      color={colors.brand.jadeGreen}
                    />
                    <Text style={styles.selectedVillageText}>
                      Đã chọn: {craftVillageType}
                    </Text>
                  </View>
                ) : null}
              </View>

              {/* Phone + Experience */}
              <View style={styles.twoColRow}>
                <View style={[styles.field, { flex: 1.35 }]}>
                  <Text style={styles.label}>Số điện thoại *</Text>
                  <TextInput
                    value={phoneNumber}
                    onChangeText={setPhoneNumber}
                    placeholder="0905 412 868"
                    placeholderTextColor={colors.text.secondary}
                    keyboardType="phone-pad"
                    style={styles.input}
                  />
                </View>

                <View style={[styles.field, { flex: 0.9 }]}>
                  <Text style={styles.label}>Số năm làm nghề</Text>
                  <TextInput
                    value={yearsOfExperience}
                    onChangeText={setYearsOfExperience}
                    placeholder="VD: 15"
                    placeholderTextColor={colors.text.secondary}
                    keyboardType="number-pad"
                    style={styles.input}
                  />
                </View>
              </View>

              {/* Optional Artisan Title */}
              <View style={styles.field}>
                <Text style={styles.label}>
                  Chức danh / Chuyên môn (tùy chọn)
                </Text>
                <TextInput
                  value={artisanTitle}
                  onChangeText={setArtisanTitle}
                  placeholder="VD: Nghệ nhân làm gốm"
                  placeholderTextColor={colors.text.secondary}
                  style={styles.input}
                />
              </View>

              {/* Optional Workshop Address */}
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

              {/* Proof Type Pills */}
              <View style={styles.field}>
                <Text style={styles.label}>Loại minh chứng *</Text>
                <View style={styles.proofPillsRow}>
                  {PROOF_TYPE_OPTIONS.map((opt) => {
                    const active = proofType === opt.value;
                    return (
                      <Pressable
                        key={opt.value}
                        onPress={() => {
                          setProofType(opt.value);
                          setError(null);
                        }}
                        style={[
                          styles.proofPill,
                          active && styles.proofPillActive,
                        ]}
                      >
                        <Ionicons
                          name={opt.icon}
                          size={15}
                          color={
                            active
                              ? colors.text.onPrimary
                              : colors.brand.deepGreen
                          }
                        />
                        <Text
                          style={[
                            styles.proofPillText,
                            active && styles.proofPillTextActive,
                          ]}
                        >
                          {opt.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
                {currentProofMeta ? (
                  <Text style={styles.proofHint}>{currentProofMeta.hint}</Text>
                ) : null}
              </View>

              {proofType === 'BUSINESS_LICENSE' && (
                <View style={styles.field}>
                  <Text style={styles.label}>Số giấy ĐKKD (tùy chọn)</Text>
                  <TextInput
                    value={businessLicenseNumber}
                    onChangeText={setBusinessLicenseNumber}
                    placeholder="GPKD-QN-2026-001"
                    placeholderTextColor={colors.text.secondary}
                    style={styles.input}
                  />
                </View>
              )}

              {/* Upload */}
              <View style={styles.field}>
                <Text style={styles.label}>Tệp minh chứng *</Text>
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
                      {proofDoc ? proofDoc.name : 'Chọn ảnh / tệp minh chứng'}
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
              {successMsg && (
                <Text style={styles.successText}>{successMsg}</Text>
              )}

              <PrimaryButton
                label={
                  isRejected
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

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.summaryRow}>
      <Text style={styles.summaryLabel}>{label}</Text>
      <Text style={styles.summaryValue} numberOfLines={1}>
        {value}
      </Text>
    </View>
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
  stepperCard: {
    backgroundColor: colors.surface.white,
    borderRadius: radii.xl,
    borderWidth: 1,
    borderColor: colors.brand.gold,
    padding: 18,
    gap: 14,
  },
  pendingPill: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.brand.goldSoft,
    borderWidth: 1,
    borderColor: colors.brand.gold,
    borderRadius: radii.pill,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  pendingPillText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.brand.deepGreen,
  },
  stepperList: {
    gap: 0,
    paddingVertical: 4,
  },
  stepRow: {
    flexDirection: 'row',
    gap: 12,
    minHeight: 62,
  },
  stepIndicatorCol: {
    alignItems: 'center',
    width: 26,
  },
  stepDot: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepDotDone: {
    backgroundColor: colors.brand.jadeGreen,
  },
  stepDotActive: {
    backgroundColor: colors.brand.goldSoft,
    borderWidth: 2,
    borderColor: colors.brand.gold,
  },
  stepDotIdle: {
    backgroundColor: colors.surface.cream,
    borderWidth: 1.5,
    borderColor: colors.border.subtle,
  },
  stepLine: {
    width: 2,
    flex: 1,
    backgroundColor: colors.border.subtle,
    marginVertical: 3,
  },
  stepLineDone: {
    backgroundColor: colors.brand.jadeGreen,
  },
  stepTextCol: {
    flex: 1,
    paddingBottom: 14,
    gap: 2,
  },
  stepTitle: {
    fontSize: 14.5,
    fontWeight: '700',
    color: colors.brand.deepGreen,
  },
  stepTitleMuted: {
    color: colors.text.secondary,
  },
  stepDesc: {
    fontSize: 12.5,
    lineHeight: 18,
    color: colors.text.secondary,
  },
  summaryBox: {
    backgroundColor: colors.surface.cream,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    padding: 13,
    gap: 8,
  },
  summaryHeading: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.brand.deepGreen,
    marginBottom: 2,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
  },
  summaryLabel: {
    fontSize: 12.5,
    color: colors.text.secondary,
  },
  summaryValue: {
    flex: 1,
    textAlign: 'right',
    fontSize: 12.5,
    fontWeight: '600',
    color: colors.text.primary,
  },
  withdrawBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    height: 44,
    borderRadius: radii.pill,
    borderWidth: 1.25,
    borderColor: 'rgba(192, 57, 43, 0.35)',
    backgroundColor: colors.semantic.errorBg,
    marginTop: 2,
  },
  withdrawBtnText: {
    fontSize: 13.5,
    fontWeight: '700',
    color: colors.semantic.error,
  },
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
  twoColRow: {
    flexDirection: 'row',
    gap: 10,
  },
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
    fontSize: 14.5,
    color: colors.text.primary,
  },
  chipRow: {
    gap: 8,
    paddingVertical: 2,
  },
  villageChip: {
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: radii.pill,
    backgroundColor: colors.surface.cream,
    borderWidth: 1,
    borderColor: colors.border.subtle,
  },
  villageChipActive: {
    backgroundColor: colors.brand.jadeGreen,
    borderColor: colors.brand.jadeGreen,
  },
  villageChipText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: colors.brand.deepGreen,
  },
  villageChipTextActive: {
    color: colors.text.onPrimary,
  },
  proposeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderStyle: 'dashed',
    borderColor: colors.brand.gold,
    backgroundColor: colors.brand.goldSoft,
  },
  proposeChipActive: {
    borderStyle: 'solid',
    borderColor: colors.brand.deepGreen,
  },
  proposeChipText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: colors.brand.deepGreen,
  },
  selectedVillageNote: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.surface.jadeTint,
    borderRadius: radii.md,
    paddingHorizontal: 11,
    paddingVertical: 8,
  },
  selectedVillageText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: colors.brand.deepGreen,
  },
  proofPillsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  proofPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    backgroundColor: colors.surface.cream,
  },
  proofPillActive: {
    backgroundColor: colors.brand.jadeGreen,
    borderColor: colors.brand.jadeGreen,
  },
  proofPillText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: colors.brand.deepGreen,
  },
  proofPillTextActive: {
    color: colors.text.onPrimary,
  },
  proofHint: {
    fontSize: 12,
    color: colors.text.secondary,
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
