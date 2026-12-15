'use client';

import React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Landmark,
  ShieldAlert,
  Users,
} from 'lucide-react';
import { useAdminStore } from '@/services/AdminStoreContext';
import {
  HeritageCard,
  PrimaryButton,
  StateContainer,
  StatusPill,
} from '@/components/ui/Primitives';

export default function AdminDashboardPage() {
  const {
    uiState,
    setUiState,
    villages,
    artisans,
    contributions,
    quizzes,
  } = useAdminStore();

  const publishedArtisans = artisans.filter(
    (a) => a.status === 'PUBLISHED' && a.consent_verified
  ).length;
  const draftArtisans = artisans.length - publishedArtisans;
  const pendingContributions = contributions.filter(
    (c) => c.status === 'PENDING' || c.status === 'REVISION_REQUESTED'
  );

  const kpis = [
    {
      label: 'Làng nghề thí điểm',
      value: villages.length,
      sub: 'Tất cả đã gắn nguồn trích dẫn',
      icon: Landmark,
    },
    {
      label: 'Nghệ nhân xác thực',
      value: `${publishedArtisans}/${artisans.length}`,
      sub: `${draftArtisans} hồ sơ chờ consent_verified`,
      icon: Users,
    },
    {
      label: 'Đóng góp chờ duyệt',
      value: pendingContributions.length,
      sub: 'Từ Nghệ nhân & Cộng tác viên',
      icon: CheckCircle2,
    },
    {
      label: 'Ngân hàng câu hỏi Quiz',
      value: quizzes.length,
      sub: 'Kèm giải thích văn hóa tức thì',
      icon: BookOpen,
    },
  ];

  return (
    <StateContainer uiState={uiState} onRetry={() => setUiState('loaded')}>
      <div className="space-y-6">
        {/* KPI Grid */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          {kpis.map((kpi) => {
            const Icon = kpi.icon;
            return (
              <HeritageCard key={kpi.label} className="p-5">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-[#5C6660]">
                      {kpi.label}
                    </p>
                    <p className="mt-2 font-heritage text-3xl font-bold text-[#183F32]">
                      {kpi.value}
                    </p>
                    <p className="mt-1 text-xs text-[#A96F4C]">{kpi.sub}</p>
                  </div>
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#D6B85A]/50 bg-[#FAF6E9] text-[#17634B]">
                    <Icon className="h-5 w-5" />
                  </div>
                </div>
              </HeritageCard>
            );
          })}
        </div>

        {/* Pending Consent & Moderation Alert */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <HeritageCard className="p-6 lg:col-span-2">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="font-heritage text-lg font-bold text-[#183F32]">
                  Hàng đợi Kiểm duyệt Tư liệu Cộng đồng
                </h2>
                <p className="text-xs text-[#5C6660]">
                  Kiểm tra nguồn gốc, quyền ghi công và consent_verified trước khi xuất bản lên Mobile App.
                </p>
              </div>
              <Link href="/moderation">
                <PrimaryButton>
                  Mở trang duyệt <ArrowRight className="h-4 w-4" />
                </PrimaryButton>
              </Link>
            </div>

            <div className="space-y-3">
              {contributions.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E6DEC5] bg-[#FAF6E9]/70 p-4"
                >
                  <div>
                    <p className="text-sm font-semibold text-[#183F32]">
                      {item.title}
                    </p>
                    <p className="mt-0.5 text-xs text-[#5C6660]">
                      {item.village_name} · Ghi công: <strong>{item.attribution_name}</strong> ·{' '}
                      {item.submitted_at}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        item.consent_verified
                          ? 'bg-[#E6F1EC] text-[#17634B]'
                          : 'bg-[#FCEAEA] text-[#C0392B]'
                      }`}
                    >
                      {item.consent_verified
                        ? 'Đã xác nhận consent'
                        : 'Thiếu consent_verified'}
                    </span>
                    <StatusPill status={item.status} />
                  </div>
                </div>
              ))}
            </div>
          </HeritageCard>

          <HeritageCard className="border-[#D6B85A]/60 bg-[#F3EBD3]/60 p-6">
            <div className="flex items-center gap-2 text-[#183F32]">
              <ShieldAlert className="h-5 w-5 text-[#A96F4C]" />
              <h2 className="font-heritage text-lg font-bold">
                Hồ sơ Nghệ nhân chờ đồng thuận
              </h2>
            </div>
            <p className="mt-1 text-xs text-[#5C6660]">
              Theo nguyên tắc đạo đức số hóa, các hồ sơ chưa tick `consent_verified` sẽ tự động bị ẩn khỏi Mobile App.
            </p>
            <div className="mt-4 space-y-3">
              {artisans
                .filter((a) => !a.consent_verified || a.status !== 'PUBLISHED')
                .map((artisan) => (
                  <div
                    key={artisan.id}
                    className="rounded-xl border border-[#D6B85A]/50 bg-[#FFFDF5] p-3.5"
                  >
                    <p className="text-sm font-semibold text-[#183F32]">
                      {artisan.attribution_name}
                    </p>
                    <p className="text-xs text-[#5C6660]">
                      {artisan.village_name} · {artisan.years_of_craft} năm nghề
                    </p>
                    <div className="mt-2 flex items-center justify-between">
                      <StatusPill status={artisan.status} />
                      <Link
                        href="/artisans"
                        className="text-xs font-semibold text-[#17634B] hover:underline"
                      >
                        Kiểm tra & Preview →
                      </Link>
                    </div>
                  </div>
                ))}
            </div>
          </HeritageCard>
        </div>
      </div>
    </StateContainer>
  );
}
