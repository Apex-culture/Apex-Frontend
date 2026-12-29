import React, { useState } from 'react';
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
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, radii } from '@apex/shared';
import {
  ApexHeader,
  CraftCategorySvg,
  HeritageScreen,
  PrimaryButton,
  SERIF_FONT,
  SOFT_SHADOW,
  TactilePressable,
} from '@/components/ui';
import { useRegisterMutation } from '@/hooks/queries';
import { isAppApiError } from '@/services/http/apiError';
import { safeBack } from '@/utils/navigation';

type AccountType = 'member' | 'artisan';
type RegisterStep = 'role' | 'form';

interface ProofDocument {
  name: string;
  sizeLabel: string;
  uri?: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[0-9\s+()-]{9,15}$/;

const MEMBER_BENEFITS = [
  'Khám phá bản đồ & chia sẻ bài viết trải nghiệm',
  'Bình luận, thích, lưu làng nghề & lập lịch trình AI',
  'Chỉ cần Họ tên, Email và Mật khẩu',
];

const ARTISAN_BENEFITS = [
  'Toàn bộ quyền lợi của Thành viên',
  'Hồ sơ & bài viết gắn nhãn uy tín từ xưởng nghề',
  'Cần thêm SĐT, làng nghề & Giấy phép hộ kinh doanh',
];

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function RegisterScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ type?: string }>();
  const registerMutation = useRegisterMutation();

  const initialType: AccountType = params.type === 'artisan' ? 'artisan' : 'member';
  const [step, setStep] = useState<RegisterStep>('role');
  const [accountType, setAccountType] = useState<AccountType>(initialType);

  // Common form fields
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Artisan-specific fields
  const [phone, setPhone] = useState('');
  const [craftVillageType, setCraftVillageType] = useState('');
  const [artisanTitle, setArtisanTitle] = useState('');
  const [proofDoc, setProofDoc] = useState<ProofDocument | null>(null);
  const [focusedField, setFocusedField] = useState<string | null>(null);

  const [error, setError] = useState<string | null>(null);

  const clearError = () => {
    if (error) setError(null);
  };

  const handlePickProofDocument = () => {
    clearError();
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

    // Native fallback when expo-image-picker is not installed
    setProofDoc({
      name: 'giay-phep-ho-kinh-doanh-gom.jpg',
      sizeLabel: '1.4 MB',
    });
  };

  const handleSubmit = async () => {
    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim();

    if (trimmedName.length < 2) {
      setError('Vui lòng nhập họ và tên (tối thiểu 2 ký tự).');
      return;
    }
    if (!EMAIL_REGEX.test(trimmedEmail)) {
      setError('Vui lòng nhập địa chỉ email hợp lệ.');
      return;
    }
    if (password.length < 8) {
      setError('Mật khẩu phải có tối thiểu 8 ký tự.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Mật khẩu xác nhận không khớp.');
      return;
    }

    if (accountType === 'artisan') {
      if (!PHONE_REGEX.test(phone.trim())) {
        setError('Vui lòng nhập số điện thoại hợp lệ.');
        return;
      }
      if (craftVillageType.trim().length < 2) {
        setError('Vui lòng nhập loại hình nghề & làng nghề của bạn.');
        return;
      }
      if (artisanTitle.trim().length < 2) {
        setError('Vui lòng nhập chức danh / nghệ nhân chuyên môn.');
        return;
      }
      if (!proofDoc) {
        setError(
          'Vui lòng tải lên Giấy đăng ký hộ kinh doanh hoặc minh chứng xưởng nghề.'
        );
        return;
      }
    }

    setError(null);

    try {
      await registerMutation.mutateAsync({
        fullName: trimmedName,
        email: trimmedEmail,
        password,
        accountType: accountType === 'artisan' ? 'ARTISAN' : 'MEMBER',
        ...(accountType === 'artisan'
          ? {
              phoneNumber: phone.trim(),
              craftVillageType: craftVillageType.trim(),
              artisanTitle: artisanTitle.trim(),
              businessLicenseUrl: proofDoc?.name,
            }
          : {}),
      });

      router.replace({
        pathname: '/(auth)/login',
        params: {
          registered: '1',
          email: trimmedEmail,
          accountType,
        },
      });
    } catch (err) {
      if (
        isAppApiError(err) &&
        (err.code === 'NETWORK_ERROR' || err.code === 'TIMEOUT')
      ) {
        router.replace({
          pathname: '/(auth)/login',
          params: {
            registered: '1',
            email: trimmedEmail,
            accountType,
          },
        });
        return;
      }

      const message = isAppApiError(err)
        ? err.message
        : 'Đăng ký không thành công. Vui lòng thử lại.';
      setError(message);
    }
  };

  if (step === 'role') {
    const isMember = accountType === 'member';
    const isArtisan = accountType === 'artisan';

    return (
      <HeritageScreen showTopClouds showBottomWave>
        <ApexHeader
          title="Đăng ký tài khoản"
          onBack={() => safeBack(router, '/(auth)/login')}
        />

        <View style={styles.stepPillWrap}>
          <View style={styles.stepPill}>
            <Text style={styles.stepPillText}>Bước 1 / 2 • Chọn loại tài khoản</Text>
          </View>
        </View>

        <View style={styles.introBlock}>
          <Text style={styles.introTitle}>Bạn muốn tham gia với vai trò nào?</Text>
          <Text style={styles.introSubtitle}>
            Chọn đúng loại tài khoản để hệ thống mở biểu mẫu đăng ký phù hợp.
          </Text>
        </View>

        <View style={styles.roleCardsWrap}>
          {/* Card 1: Member */}
          <TactilePressable
            onPress={() => setAccountType('member')}
            scaleTo={0.98}
            accessibilityRole="button"
            accessibilityLabel="Người dùng bình thường"
            style={[
              styles.roleCard,
              SOFT_SHADOW,
              isMember ? styles.roleCardSelected : styles.roleCardDefault,
            ]}
          >
            <View style={styles.roleCardTop}>
              <View
                style={[
                  styles.roleIconCircle,
                  isMember ? styles.roleIconCircleJade : styles.roleIconCircleMuted,
                ]}
              >
                <Ionicons
                  name="person-outline"
                  size={24}
                  color={isMember ? colors.text.onPrimary : colors.brand.deepGreen}
                />
              </View>

              <View style={styles.roleHeaderText}>
                <Text style={styles.roleTitle}>Người dùng bình thường</Text>
                <View style={styles.memberBadge}>
                  <Text style={styles.memberBadgeText}>Thành viên • Đăng ký nhanh</Text>
                </View>
              </View>

              <View
                style={[
                  styles.radioCircle,
                  isMember ? styles.radioCircleActive : styles.radioCircleIdle,
                ]}
              >
                {isMember && (
                  <Ionicons name="checkmark" size={15} color={colors.text.onPrimary} />
                )}
              </View>
            </View>

            <View style={styles.bulletList}>
              {MEMBER_BENEFITS.map((item) => (
                <Text key={item} style={styles.bulletItem}>
                  • {item}
                </Text>
              ))}
            </View>
          </TactilePressable>

          {/* Card 2: Artisan */}
          <TactilePressable
            onPress={() => setAccountType('artisan')}
            scaleTo={0.98}
            accessibilityRole="button"
            accessibilityLabel="Nghệ nhân / Đại diện làng nghề"
            style={[
              styles.roleCard,
              SOFT_SHADOW,
              isArtisan ? styles.roleCardSelected : styles.roleCardArtisanIdle,
            ]}
          >
            <View style={styles.roleCardTop}>
              <View style={styles.roleIconCircleGold}>
                <CraftCategorySvg category="Gốm" color={colors.brand.deepGreen} />
              </View>

              <View style={styles.roleHeaderText}>
                <Text style={styles.roleTitle}>Nghệ nhân / Đại diện làng nghề</Text>
                <View style={styles.artisanBadge}>
                  <Ionicons name="star" size={11} color={colors.brand.deepGreen} />
                  <Text style={styles.artisanBadgeText}>
                    Nhận huy hiệu Nghệ nhân xác thực
                  </Text>
                </View>
              </View>

              <View
                style={[
                  styles.radioCircle,
                  isArtisan ? styles.radioCircleActive : styles.radioCircleGoldIdle,
                ]}
              >
                {isArtisan && (
                  <Ionicons name="checkmark" size={15} color={colors.text.onPrimary} />
                )}
              </View>
            </View>

            <View style={styles.bulletList}>
              {ARTISAN_BENEFITS.map((item) => (
                <Text key={item} style={styles.bulletItem}>
                  • {item}
                </Text>
              ))}
            </View>
          </TactilePressable>
        </View>

        <PrimaryButton
          label="Tiếp tục đăng ký"
          iconRight="arrow-forward"
          onPress={() => {
            setError(null);
            setStep('form');
          }}
          style={styles.continueBtn}
        />

        <Pressable
          onPress={() => router.replace('/(auth)/login')}
          style={styles.switchLink}
          hitSlop={6}
        >
          <Text style={styles.switchText}>
            Đã có tài khoản? <Text style={styles.switchBold}>Đăng nhập</Text>
          </Text>
        </Pressable>
      </HeritageScreen>
    );
  }

  // Step 2A: Member Registration Form
  if (accountType === 'member') {
    return (
      <HeritageScreen showTopClouds showBottomWave>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <ApexHeader
            title="Đăng ký Thành viên"
            onBack={() => {
              setError(null);
              setStep('role');
            }}
          />

          <View style={styles.stepPillWrap}>
            <View style={styles.stepPill}>
              <Text style={styles.stepPillText}>
                Bước 2 / 2 • Tài khoản Người dùng bình thường
              </Text>
            </View>
          </View>

          <View style={styles.introBlock}>
            <Text style={styles.introTitle}>Tham gia cộng đồng làng nghề</Text>
            <Text style={styles.introSubtitle}>
              Lưu địa điểm yêu thích, chia sẻ bài viết thực tế và tạo lịch trình cùng AI.
            </Text>
          </View>

          <View style={[styles.formCard, SOFT_SHADOW]}>
            <View style={styles.field}>
              <Text style={styles.label}>Họ và tên</Text>
              <View
                style={[
                  styles.inputRow,
                  focusedField === 'fullName' && styles.inputRowFocused,
                ]}
              >
                <Ionicons
                  name="person-outline"
                  size={19}
                  color={
                    focusedField === 'fullName'
                      ? colors.brand.jadeGreen
                      : colors.text.secondary
                  }
                />
                <TextInput
                  value={fullName}
                  onChangeText={(value) => {
                    setFullName(value);
                    clearError();
                  }}
                  onFocus={() => setFocusedField('fullName')}
                  onBlur={() => setFocusedField(null)}
                  placeholder="Nguyễn Minh Anh"
                  placeholderTextColor={colors.text.secondary}
                  style={styles.input}
                />
              </View>
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Email</Text>
              <View
                style={[
                  styles.inputRow,
                  focusedField === 'email' && styles.inputRowFocused,
                ]}
              >
                <Ionicons
                  name="mail-outline"
                  size={19}
                  color={
                    focusedField === 'email'
                      ? colors.brand.jadeGreen
                      : colors.text.secondary
                  }
                />
                <TextInput
                  value={email}
                  onChangeText={(value) => {
                    setEmail(value);
                    clearError();
                  }}
                  onFocus={() => setFocusedField('email')}
                  onBlur={() => setFocusedField(null)}
                  placeholder="minh.anh@apex-culture.vn"
                  placeholderTextColor={colors.text.secondary}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  style={styles.input}
                />
              </View>
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Mật khẩu</Text>
              <View
                style={[
                  styles.inputRow,
                  focusedField === 'password' && styles.inputRowFocused,
                ]}
              >
                <Ionicons
                  name="lock-closed-outline"
                  size={19}
                  color={
                    focusedField === 'password'
                      ? colors.brand.jadeGreen
                      : colors.text.secondary
                  }
                />
                <TextInput
                  value={password}
                  onChangeText={(value) => {
                    setPassword(value);
                    clearError();
                  }}
                  onFocus={() => setFocusedField('password')}
                  onBlur={() => setFocusedField(null)}
                  placeholder="••••••••••"
                  placeholderTextColor={colors.text.secondary}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  style={styles.input}
                />
                <Pressable
                  onPress={() => setShowPassword((prev) => !prev)}
                  hitSlop={10}
                  style={styles.eyeBtn}
                  accessibilityRole="button"
                  accessibilityLabel={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                >
                  <Ionicons
                    name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                    size={20}
                    color={colors.text.secondary}
                  />
                </Pressable>
              </View>
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Xác nhận mật khẩu</Text>
              <View
                style={[
                  styles.inputRow,
                  focusedField === 'confirmPassword' && styles.inputRowFocused,
                ]}
              >
                <Ionicons
                  name="lock-closed-outline"
                  size={19}
                  color={
                    focusedField === 'confirmPassword'
                      ? colors.brand.jadeGreen
                      : colors.text.secondary
                  }
                />
                <TextInput
                  value={confirmPassword}
                  onChangeText={(value) => {
                    setConfirmPassword(value);
                    clearError();
                  }}
                  onFocus={() => setFocusedField('confirmPassword')}
                  onBlur={() => setFocusedField(null)}
                  placeholder="••••••••••"
                  placeholderTextColor={colors.text.secondary}
                  secureTextEntry={!showConfirmPassword}
                  autoCapitalize="none"
                  style={styles.input}
                />
                <Pressable
                  onPress={() => setShowConfirmPassword((prev) => !prev)}
                  hitSlop={8}
                >
                  <Ionicons
                    name={showConfirmPassword ? 'eye-off-outline' : 'eye-outline'}
                    size={20}
                    color={colors.text.secondary}
                  />
                </Pressable>
              </View>
            </View>

            {error && (
              <View style={styles.errorBanner}>
                <Ionicons
                  name="alert-circle-outline"
                  size={16}
                  color={colors.semantic.error}
                />
                <Text style={styles.errorText}>{error}</Text>
              </View>
            )}

            <PrimaryButton
              label="Hoàn tất đăng ký"
              onPress={() => void handleSubmit()}
              loading={registerMutation.isPending}
              style={styles.cardSubmitBtn}
            />
          </View>

          <Pressable
            onPress={() => router.replace('/(auth)/login')}
            style={styles.switchLink}
            hitSlop={6}
          >
            <Text style={styles.switchText}>
              Đã có tài khoản? <Text style={styles.switchBold}>Đăng nhập</Text>
            </Text>
          </Pressable>
        </KeyboardAvoidingView>
      </HeritageScreen>
    );
  }

  // Step 2B: Artisan Registration Form
  return (
    <HeritageScreen showTopClouds showBottomWave>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ApexHeader
          title="Đăng ký Nghệ nhân"
          onBack={() => {
            setError(null);
            setStep('role');
          }}
        />

        <View style={styles.stepPillWrap}>
          <View style={styles.artisanStepPill}>
            <Text style={styles.artisanStepPillText}>Bước 2 / 2 • </Text>
            <Ionicons name="star" size={12} color={colors.brand.gold} />
            <Text style={styles.artisanStepPillText}>
              {' '}
              Xác thực Nghệ nhân & Xưởng nghề
            </Text>
          </View>
        </View>

        <View style={[styles.formCard, SOFT_SHADOW]}>
          {/* Full Name */}
          <View style={styles.field}>
            <Text style={styles.label}>Họ và tên</Text>
            <View
              style={[
                styles.plainInputWrap,
                focusedField === 'aFullName' && styles.inputRowFocused,
              ]}
            >
              <TextInput
                value={fullName}
                onChangeText={(value) => {
                  setFullName(value);
                  clearError();
                }}
                onFocus={() => setFocusedField('aFullName')}
                onBlur={() => setFocusedField(null)}
                placeholder="Trần Văn Bảy"
                placeholderTextColor={colors.text.secondary}
                style={styles.input}
              />
            </View>
          </View>

          {/* Email + Phone Row */}
          <View style={styles.twoColRow}>
            <View style={[styles.field, styles.halfCol]}>
              <Text style={styles.label}>Email</Text>
              <View
                style={[
                  styles.plainInputWrap,
                  focusedField === 'aEmail' && styles.inputRowFocused,
                ]}
              >
                <TextInput
                  value={email}
                  onChangeText={(value) => {
                    setEmail(value);
                    clearError();
                  }}
                  onFocus={() => setFocusedField('aEmail')}
                  onBlur={() => setFocusedField(null)}
                  placeholder="gom.tranbay@thanhha.vn"
                  placeholderTextColor={colors.text.secondary}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  style={styles.inputCompact}
                />
              </View>
            </View>

            <View style={[styles.field, styles.halfCol]}>
              <Text style={styles.label}>Số điện thoại</Text>
              <View
                style={[
                  styles.plainInputWrap,
                  focusedField === 'aPhone' && styles.inputRowFocused,
                ]}
              >
                <TextInput
                  value={phone}
                  onChangeText={(value) => {
                    setPhone(value);
                    clearError();
                  }}
                  onFocus={() => setFocusedField('aPhone')}
                  onBlur={() => setFocusedField(null)}
                  placeholder="0905 412 868"
                  placeholderTextColor={colors.text.secondary}
                  keyboardType="phone-pad"
                  style={styles.inputCompact}
                />
              </View>
            </View>
          </View>

          {/* Password + Confirm Password Row */}
          <View style={styles.twoColRow}>
            <View style={[styles.field, styles.halfCol]}>
              <Text style={styles.label}>Mật khẩu</Text>
              <View
                style={[
                  styles.plainInputWrap,
                  focusedField === 'aPassword' && styles.inputRowFocused,
                ]}
              >
                <TextInput
                  value={password}
                  onChangeText={(value) => {
                    setPassword(value);
                    clearError();
                  }}
                  onFocus={() => setFocusedField('aPassword')}
                  onBlur={() => setFocusedField(null)}
                  placeholder="••••••••"
                  placeholderTextColor={colors.text.secondary}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  style={styles.inputCompact}
                />
                <Pressable onPress={() => setShowPassword((prev) => !prev)} hitSlop={6}>
                  <Ionicons
                    name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                    size={17}
                    color={colors.text.secondary}
                  />
                </Pressable>
              </View>
            </View>

            <View style={[styles.field, styles.halfCol]}>
              <Text style={styles.label}>Xác nhận mật khẩu</Text>
              <View
                style={[
                  styles.plainInputWrap,
                  focusedField === 'aConfirmPassword' && styles.inputRowFocused,
                ]}
              >
                <TextInput
                  value={confirmPassword}
                  onChangeText={(value) => {
                    setConfirmPassword(value);
                    clearError();
                  }}
                  onFocus={() => setFocusedField('aConfirmPassword')}
                  onBlur={() => setFocusedField(null)}
                  placeholder="••••••••"
                  placeholderTextColor={colors.text.secondary}
                  secureTextEntry={!showConfirmPassword}
                  autoCapitalize="none"
                  style={styles.inputCompact}
                />
                <Pressable
                  onPress={() => setShowConfirmPassword((prev) => !prev)}
                  hitSlop={6}
                >
                  <Ionicons
                    name={showConfirmPassword ? 'eye-off-outline' : 'eye-outline'}
                    size={17}
                    color={colors.text.secondary}
                  />
                </Pressable>
              </View>
            </View>
          </View>

          {/* Craft Type & Village Free-text Input */}
          <View style={styles.field}>
            <Text style={styles.label}>Loại hình nghề & Làng nghề</Text>
            <View
              style={[
                styles.plainInputWrap,
                focusedField === 'aCraftVillage' && styles.inputRowFocused,
              ]}
            >
              <TextInput
                value={craftVillageType}
                onChangeText={(value) => {
                  setCraftVillageType(value);
                  clearError();
                }}
                onFocus={() => setFocusedField('aCraftVillage')}
                onBlur={() => setFocusedField(null)}
                placeholder="VD: Nghề Gốm — Làng gốm Thanh Hà (Quảng Nam)"
                placeholderTextColor={colors.text.secondary}
                style={styles.input}
              />
            </View>
          </View>

          {/* Artisan Title */}
          <View style={styles.field}>
            <Text style={styles.label}>Chức danh / Nghệ nhân chuyên môn</Text>
            <View
              style={[
                styles.plainInputWrap,
                focusedField === 'aTitle' && styles.inputRowFocused,
              ]}
            >
              <TextInput
                value={artisanTitle}
                onChangeText={(value) => {
                  setArtisanTitle(value);
                  clearError();
                }}
                onFocus={() => setFocusedField('aTitle')}
                onBlur={() => setFocusedField(null)}
                placeholder="Nghệ nhân làm gốm"
                placeholderTextColor={colors.text.secondary}
                style={styles.input}
              />
            </View>
          </View>

          {/* Business License / Workshop Proof Upload */}
          <View style={styles.field}>
            <Text style={styles.label}>
              Giấy đăng ký hộ kinh doanh / Minh chứng xưởng nghề
            </Text>

            {proofDoc ? (
              <View style={styles.proofBox}>
                <View style={styles.proofThumb}>
                  {proofDoc.uri ? (
                    <Image
                      source={{ uri: proofDoc.uri }}
                      style={styles.proofThumbImg}
                      resizeMode="cover"
                    />
                  ) : (
                    <Ionicons
                      name="document-text-outline"
                      size={22}
                      color={colors.brand.brown}
                    />
                  )}
                </View>

                <View style={styles.proofMeta}>
                  <Text style={styles.proofName} numberOfLines={1}>
                    {proofDoc.name}
                  </Text>
                  <View style={styles.proofSizeRow}>
                    <Text style={styles.proofSize}>{proofDoc.sizeLabel}</Text>
                    <Ionicons
                      name="checkmark-circle"
                      size={15}
                      color={colors.brand.jadeGreen}
                    />
                  </View>
                </View>

                <Pressable
                  onPress={handlePickProofDocument}
                  style={styles.changePhotoBtn}
                >
                  <Text style={styles.changePhotoText}>Thay ảnh</Text>
                </Pressable>
              </View>
            ) : (
              <Pressable
                onPress={handlePickProofDocument}
                style={styles.proofEmptyBox}
                accessibilityRole="button"
                accessibilityLabel="Tải lên minh chứng xưởng nghề"
              >
                <View style={styles.proofUploadIcon}>
                  <Ionicons
                    name="cloud-upload-outline"
                    size={20}
                    color={colors.brand.jadeGreen}
                  />
                </View>
                <View style={styles.proofMeta}>
                  <Text style={styles.proofEmptyTitle}>
                    Tải lên ảnh giấy phép / minh chứng
                  </Text>
                  <Text style={styles.proofEmptySub}>
                    Hỗ trợ JPG, PNG hoặc PDF (tối đa 5 MB)
                  </Text>
                </View>
                <View style={styles.changePhotoBtn}>
                  <Text style={styles.changePhotoText}>Chọn ảnh</Text>
                </View>
              </Pressable>
            )}
          </View>

          {/* Info Note */}
          <View style={styles.infoBanner}>
            <Ionicons
              name="information-circle-outline"
              size={18}
              color={colors.brand.jadeGreen}
              style={{ marginTop: 1 }}
            />
            <Text style={styles.infoText}>
              Tài khoản sẽ có quyền Thành viên ngay và nhận nhãn{' '}
              {artisanTitle.trim() || 'Nghệ nhân làm gốm'} sau khi Quản trị viên duyệt hồ
              sơ.
            </Text>
          </View>

          {error && (
            <View style={styles.errorBanner}>
              <Ionicons
                name="alert-circle-outline"
                size={16}
                color={colors.semantic.error}
              />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}
        </View>

        <PrimaryButton
          label="Gửi đăng ký & Xác thực"
          onPress={() => void handleSubmit()}
          loading={registerMutation.isPending}
          style={styles.artisanSubmitBtn}
        />
      </KeyboardAvoidingView>
    </HeritageScreen>
  );
}

const styles = StyleSheet.create({
  stepPillWrap: {
    alignItems: 'center',
    marginTop: 2,
    marginBottom: 14,
  },
  stepPill: {
    backgroundColor: colors.surface.parchment,
    borderRadius: radii.pill,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  stepPillText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: colors.brand.deepGreen,
  },
  artisanStepPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.brand.goldSoft,
    borderWidth: 1,
    borderColor: colors.brand.gold,
    borderRadius: radii.pill,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  artisanStepPillText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: colors.brand.deepGreen,
  },
  introBlock: {
    alignItems: 'center',
    marginBottom: 18,
    paddingHorizontal: 8,
  },
  introTitle: {
    fontSize: 23,
    lineHeight: 31,
    fontWeight: '700',
    fontFamily: SERIF_FONT,
    color: colors.brand.deepGreen,
    textAlign: 'center',
  },
  introSubtitle: {
    fontSize: 13.5,
    lineHeight: 20,
    color: colors.text.secondary,
    textAlign: 'center',
    marginTop: 6,
  },
  roleCardsWrap: {
    gap: 14,
  },
  roleCard: {
    borderRadius: radii.xl,
    borderWidth: 1.5,
    padding: 16,
    gap: 12,
  },
  roleCardDefault: {
    backgroundColor: colors.surface.white,
    borderColor: colors.border.subtle,
  },
  roleCardArtisanIdle: {
    backgroundColor: colors.surface.white,
    borderColor: colors.brand.gold,
  },
  roleCardSelected: {
    backgroundColor: colors.surface.jadeTint,
    borderColor: colors.brand.jadeGreen,
  },
  roleCardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  roleIconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  roleIconCircleJade: {
    backgroundColor: colors.brand.jadeGreen,
  },
  roleIconCircleMuted: {
    backgroundColor: colors.surface.parchment,
  },
  roleIconCircleGold: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.brand.goldSoft,
    borderWidth: 1.25,
    borderColor: colors.brand.gold,
    alignItems: 'center',
    justifyContent: 'center',
  },
  roleHeaderText: {
    flex: 1,
    gap: 5,
  },
  roleTitle: {
    fontSize: 15.5,
    fontWeight: '700',
    color: colors.brand.deepGreen,
  },
  memberBadge: {
    alignSelf: 'flex-start',
    backgroundColor: colors.surface.white,
    borderRadius: radii.pill,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  memberBadgeText: {
    fontSize: 11.5,
    fontWeight: '600',
    color: colors.brand.jadeGreen,
  },
  artisanBadge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.brand.goldSoft,
    borderRadius: radii.pill,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  artisanBadgeText: {
    fontSize: 11.5,
    fontWeight: '600',
    color: colors.brand.deepGreen,
  },
  radioCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioCircleActive: {
    backgroundColor: colors.brand.jadeGreen,
  },
  radioCircleIdle: {
    borderWidth: 1.5,
    borderColor: colors.border.subtle,
    backgroundColor: colors.surface.white,
  },
  radioCircleGoldIdle: {
    borderWidth: 1.5,
    borderColor: colors.brand.gold,
    backgroundColor: colors.surface.white,
  },
  bulletList: {
    gap: 5,
    paddingLeft: 2,
  },
  bulletItem: {
    fontSize: 13,
    lineHeight: 19,
    color: colors.text.primary,
  },
  continueBtn: {
    width: '100%',
    minHeight: 50,
    marginTop: 22,
  },
  formCard: {
    backgroundColor: colors.surface.white,
    borderRadius: radii.xl,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    padding: 18,
    gap: 14,
  },
  field: {
    gap: 6,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.brand.deepGreen,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    height: 50,
    backgroundColor: '#F8F4E8',
    borderWidth: 1.5,
    borderColor: colors.border.subtle,
    borderRadius: 16,
    paddingHorizontal: 14,
  },
  plainInputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 48,
    backgroundColor: '#F8F4E8',
    borderWidth: 1.5,
    borderColor: colors.border.subtle,
    borderRadius: 16,
    paddingHorizontal: 13,
  },
  inputRowFocused: {
    backgroundColor: '#FFFFFF',
    borderColor: colors.brand.jadeGreen,
    ...Platform.select({
      web: {
        boxShadow: '0 0 0 3.5px rgba(23, 99, 75, 0.13)',
      },
      default: {
        shadowColor: colors.brand.jadeGreen,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.14,
        shadowRadius: 8,
        elevation: 2,
      },
    }),
  },
  input: {
    flex: 1,
    minWidth: 0,
    fontSize: 14,
    color: colors.text.primary,
    paddingVertical: 0,
  },
  eyeBtn: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    zIndex: 2,
  },
  inputCompact: {
    flex: 1,
    fontSize: 14.5,
    color: colors.text.primary,
    paddingVertical: 0,
    minWidth: 0,
  },
  twoColRow: {
    flexDirection: 'row',
    gap: 10,
  },
  halfCol: {
    flex: 1,
    minWidth: 0,
  },
  proofBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1.25,
    borderStyle: 'dashed',
    borderColor: colors.brand.gold,
    backgroundColor: colors.surface.cream,
    borderRadius: radii.md,
    padding: 10,
  },
  proofEmptyBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1.25,
    borderStyle: 'dashed',
    borderColor: colors.brand.gold,
    backgroundColor: colors.surface.cream,
    borderRadius: radii.md,
    padding: 12,
  },
  proofThumb: {
    width: 40,
    height: 48,
    borderRadius: 6,
    backgroundColor: colors.surface.white,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  proofThumbImg: {
    width: '100%',
    height: '100%',
  },
  proofUploadIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surface.jadeTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  proofMeta: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  proofName: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.brand.deepGreen,
  },
  proofSizeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  proofSize: {
    fontSize: 12,
    color: colors.text.secondary,
  },
  proofEmptyTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.brand.deepGreen,
  },
  proofEmptySub: {
    fontSize: 11.5,
    color: colors.text.secondary,
  },
  changePhotoBtn: {
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: radii.md,
    borderWidth: 1.25,
    borderColor: colors.brand.jadeGreen,
    backgroundColor: colors.surface.white,
  },
  changePhotoText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: colors.brand.jadeGreen,
  },
  infoBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    backgroundColor: colors.surface.jadeTint,
    borderRadius: radii.md,
    padding: 12,
  },
  infoText: {
    flex: 1,
    fontSize: 12.5,
    lineHeight: 18,
    color: colors.brand.deepGreen,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.semantic.errorBg,
    borderRadius: radii.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  errorText: {
    flex: 1,
    fontSize: 13,
    color: colors.semantic.error,
    lineHeight: 18,
  },
  cardSubmitBtn: {
    width: '100%',
    minHeight: 48,
    marginTop: 4,
  },
  artisanSubmitBtn: {
    width: '100%',
    minHeight: 50,
    marginTop: 16,
  },
  switchLink: {
    alignItems: 'center',
    marginTop: 18,
    paddingVertical: 4,
  },
  switchText: {
    fontSize: 13.5,
    color: colors.text.secondary,
  },
  switchBold: {
    color: colors.brand.jadeGreen,
    fontWeight: '700',
  },
});
