import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, radii } from '@apex/shared';
import { ApexBrandHeader } from '@/components/ui/ApexLogo';
import {
  HeritageMobileCanvas,
  SERIF_FONT,
  SOFT_SHADOW,
} from '@/components/ui/HeritageDecorations';
import { PrimaryButton, SecondaryButton } from '@/components/ui/Primitives';
import {
  API_BASE_URL,
  BACKEND_ROOT_URL,
  checkBackendHealth,
  fetchBackendVillages,
  loginExplorer,
  type ApiCallResult,
  type AuthResponseData,
  type BackendVillage,
  type HealthData,
} from '@/services/apiClient';

export default function BackendCheckScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [healthResult, setHealthResult] =
    useState<ApiCallResult<HealthData> | null>(null);
  const [villagesResult, setVillagesResult] =
    useState<ApiCallResult<BackendVillage[]> | null>(null);

  const [loginLoading, setLoginLoading] = useState(false);
  const [loginResult, setLoginResult] =
    useState<ApiCallResult<AuthResponseData> | null>(null);

  const runConnectionChecks = useCallback(async () => {
    setLoading(true);
    const [health, villages] = await Promise.all([
      checkBackendHealth(),
      fetchBackendVillages(),
    ]);
    setHealthResult(health);
    setVillagesResult(villages);
    setLoading(false);
  }, []);

  useEffect(() => {
    void runConnectionChecks();
  }, [runConnectionChecks]);

  const handleTestLogin = async () => {
    setLoginLoading(true);
    const result = await loginExplorer();
    setLoginResult(result);
    setLoginLoading(false);
  };

  const villagesList = Array.isArray(villagesResult?.data)
    ? villagesResult.data
    : [];

  return (
    <HeritageMobileCanvas showTopClouds>
      <SafeAreaView style={styles.safe}>
        <ScrollView
          contentContainerStyle={styles.scroll}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.topRow}>
            <Pressable
              onPress={() =>
                router.canGoBack() ? router.back() : router.replace('/')
              }
              style={styles.backBtn}
            >
              <Ionicons
                name="arrow-back"
                size={20}
                color={colors.brand.deepGreen}
              />
              <Text style={styles.backText}>Quay lại</Text>
            </Pressable>
            <ApexBrandHeader compact />
          </View>

          <Text style={styles.title}>Kiểm tra kết nối Apex-Backend</Text>
          <Text style={styles.subtitle}>
            API Base: {API_BASE_URL}
            {'\n'}Health Root: {BACKEND_ROOT_URL}/health
          </Text>

          <View style={styles.actionsRow}>
            <PrimaryButton
              label={loading ? 'Đang kiểm tra...' : 'Thử kết nối lại'}
              iconRight="refresh"
              onPress={runConnectionChecks}
              disabled={loading}
              style={{ flex: 1 }}
            />
          </View>

          {/* GET /health */}
          <StatusCard
            title="1. GET /health"
            loading={loading}
            result={healthResult}
            successSummary={
              healthResult?.data?.status
                ? `Service: ${healthResult.data.service ?? 'apex-backend'} (${healthResult.data.status})`
                : 'Kết nối thành công'
            }
          />

          {/* GET /api/v1/villages */}
          <StatusCard
            title="2. GET /api/v1/villages"
            loading={loading}
            result={villagesResult}
            successSummary={`Đã tải ${villagesList.length} làng nghề từ Backend`}
          >
            {villagesResult?.ok && (
              <View style={styles.listBox}>
                {villagesList.length === 0 ? (
                  <Text style={styles.emptyText}>
                    Backend trả về danh sách trống (0 làng nghề).
                  </Text>
                ) : (
                  villagesList.map((v, idx) => (
                    <View key={v.id || idx} style={styles.villageRow}>
                      <Ionicons
                        name="location-outline"
                        size={16}
                        color={colors.brand.jadeGreen}
                      />
                      <Text style={styles.villageName}>{v.name}</Text>
                      {v.province ? (
                        <Text style={styles.villageMeta}>{v.province}</Text>
                      ) : null}
                    </View>
                  ))
                )}
              </View>
            )}
          </StatusCard>

          {/* POST /api/v1/auth/login */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>
              3. Test Login Explorer (POST /api/v1/auth/login)
            </Text>
            <Text style={styles.credText}>
              Tài khoản mẫu: minh.anh@apex-heritage.vn / Explorer@123
            </Text>
            <SecondaryButton
              label={
                loginLoading ? 'Đang đăng nhập...' : 'Test Login Explorer'
              }
              onPress={() => {
                if (!loginLoading) void handleTestLogin();
              }}
              style={{ marginTop: 10 }}
            />
            {loginLoading && (
              <ActivityIndicator
                style={{ marginTop: 10 }}
                color={colors.brand.jadeGreen}
              />
            )}
            {!loginLoading && loginResult && (
              <ResultDetails
                result={loginResult}
                successSummary={`Đăng nhập thành công${
                  loginResult.data?.user?.email
                    ? `: ${loginResult.data.user.email}`
                    : ''
                }`}
              />
            )}
          </View>
        </ScrollView>
      </SafeAreaView>
    </HeritageMobileCanvas>
  );
}

function StatusCard<T>({
  title,
  loading,
  result,
  successSummary,
  children,
}: {
  title: string;
  loading: boolean;
  result: ApiCallResult<T> | null;
  successSummary: string;
  children?: React.ReactNode;
}) {
  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>{title}</Text>
      {loading ? (
        <View style={styles.loadingRow}>
          <ActivityIndicator color={colors.brand.jadeGreen} />
          <Text style={styles.loadingText}>Đang gọi API...</Text>
        </View>
      ) : result ? (
        <>
          <ResultDetails result={result} successSummary={successSummary} />
          {children}
        </>
      ) : null}
    </View>
  );
}

function ResultDetails<T>({
  result,
  successSummary,
}: {
  result: ApiCallResult<T>;
  successSummary: string;
}) {
  return (
    <View
      style={[
        styles.statusBox,
        result.ok ? styles.statusSuccess : styles.statusError,
      ]}
    >
      <View style={styles.statusHeader}>
        <Ionicons
          name={result.ok ? 'checkmark-circle' : 'alert-circle'}
          size={18}
          color={result.ok ? '#17634B' : '#B91C1C'}
        />
        <Text
          style={[
            styles.statusLabel,
            { color: result.ok ? '#17634B' : '#B91C1C' },
          ]}
        >
          {result.ok ? successSummary : 'Kết nối thất bại'}
        </Text>
      </View>
      <Text style={styles.metaLine}>URL: {result.url}</Text>
      <Text style={styles.metaLine}>
        HTTP Status: {result.status ?? 'Không có phản hồi (Network)'}
      </Text>
      {!result.ok && (
        <Text style={styles.errorDetail}>
          Mã lỗi: {result.errorCode ?? 'UNKNOWN'} — {result.errorMessage}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, zIndex: 2 },
  scroll: { padding: 18, paddingBottom: 36, gap: 14 },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: radii.pill,
    backgroundColor: colors.surface.white,
    borderWidth: 1,
    borderColor: colors.border.subtle,
  },
  backText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.brand.deepGreen,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.brand.deepGreen,
    fontFamily: SERIF_FONT,
  },
  subtitle: {
    fontSize: 12.5,
    color: colors.text.secondary,
    lineHeight: 19,
    backgroundColor: colors.surface.white,
    padding: 10,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border.subtle,
  },
  actionsRow: { flexDirection: 'row', gap: 10 },
  card: {
    backgroundColor: colors.surface.white,
    borderRadius: radii.lg,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    ...SOFT_SHADOW,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.brand.deepGreen,
    marginBottom: 8,
  },
  credText: {
    fontSize: 12.5,
    color: colors.text.secondary,
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 6,
  },
  loadingText: {
    fontSize: 13,
    color: colors.text.secondary,
  },
  statusBox: {
    marginTop: 8,
    padding: 10,
    borderRadius: radii.md,
    borderWidth: 1,
    gap: 4,
  },
  statusSuccess: {
    backgroundColor: '#ECFDF5',
    borderColor: '#A7F3D0',
  },
  statusError: {
    backgroundColor: '#FEF2F2',
    borderColor: '#FECACA',
  },
  statusHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statusLabel: {
    fontSize: 13.5,
    fontWeight: '700',
    flex: 1,
  },
  metaLine: {
    fontSize: 11.5,
    color: colors.text.secondary,
  },
  errorDetail: {
    fontSize: 12,
    fontWeight: '600',
    color: '#B91C1C',
    marginTop: 2,
  },
  listBox: {
    marginTop: 10,
    gap: 6,
  },
  villageRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderRadius: radii.sm,
    backgroundColor: colors.surface.cream,
  },
  villageName: {
    flex: 1,
    fontSize: 13.5,
    fontWeight: '600',
    color: colors.brand.deepGreen,
  },
  villageMeta: {
    fontSize: 12,
    color: colors.text.secondary,
  },
  emptyText: {
    fontSize: 13,
    color: colors.text.secondary,
    fontStyle: 'italic',
  },
});
