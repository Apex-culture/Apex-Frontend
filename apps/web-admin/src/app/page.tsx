'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BadgeCheck,
  Flag,
  Landmark,
  Users,
} from 'lucide-react';
import {
  getAdminSummaryApi,
  type AdminSummaryDto,
} from '@/services/adminApi';
import { useAdminStore } from '@/services/AdminStoreContext';

export default function AdminDashboardPage() {
  const { session } = useAdminStore();
  const [summary, setSummary] = useState<AdminSummaryDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    getAdminSummaryApi(session?.accessToken)
      .then((data) => {
        if (active) setSummary(data);
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : 'Không thể tải dữ liệu tổng quan từ máy chủ.'
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [session?.accessToken]);

  const cards = [
    {
      label: 'Tổng người dùng',
      value: summary?.totalUsers ?? '—',
      href: '/users',
      cta: 'Quản lý người dùng',
      icon: Users,
      accent: 'text-[#143025]',
    },
    {
      label: 'Chờ duyệt tick Nghệ nhân',
      value: summary?.pendingArtisans ?? '—',
      href: '/artisans',
      cta: 'Duyệt hồ sơ',
      icon: BadgeCheck,
      accent: 'text-[#B7821A]',
    },
    {
      label: 'Báo cáo vi phạm mở',
      value: summary?.pendingReports ?? '—',
      href: '/moderation',
      cta: 'Xem báo cáo',
      icon: Flag,
      accent: 'text-[#C0392B]',
    },
    {
      label: 'Làng nghề đang quản lý',
      value: summary?.totalVillages ?? '—',
      href: '/villages',
      cta: 'Làng nghề & Video',
      icon: Landmark,
      accent: 'text-[#17634B]',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-[#143025]">
            Tổng quan hệ thống
          </h1>
          <p className="mt-1 text-sm text-[#64736B]">
            Quản trị người dùng, xét duyệt tick Nghệ nhân, báo cáo cộng đồng và
            tư liệu làng nghề.
          </p>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-[#C0392B]/25 bg-[#FDECEC] px-4 py-3 text-sm text-[#C0392B]">
          {error}
        </div>
      )}

      {/* KPI Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="flex flex-col justify-between rounded-xl border border-[#E3E7E4] bg-white p-5"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#64736B]">
                  {card.label}
                </span>
                <Icon className="h-4 w-4 text-[#8B9891]" />
              </div>
              <div
                className={`mt-2 text-3xl font-bold tracking-tight ${card.accent}`}
              >
                {loading ? '...' : card.value}
              </div>
              <Link
                href={card.href}
                className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#17634B] hover:underline"
              >
                {card.cta}
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          );
        })}
      </div>

      {/* Quick Shortcuts */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-[#E3E7E4] bg-white p-5">
          <h2 className="text-sm font-bold text-[#143025]">
            Hàng chờ xét duyệt tick Nghệ nhân
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-[#64736B]">
            Xem ảnh xưởng, chứng nhận nghề hoặc giấy ĐKKD do người dùng gửi lên.
            Khi duyệt, hệ thống tự động cập nhật huy hiệu tick Nghệ nhân mà
            không đổi role tài khoản.
          </p>
          <Link
            href="/artisans"
            className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-[#143025] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#17634B]"
          >
            Mở danh sách duyệt tick
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="rounded-xl border border-[#E3E7E4] bg-white p-5">
          <h2 className="text-sm font-bold text-[#143025]">
            Quản lý Làng nghề &amp; Video tư liệu
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-[#64736B]">
            Theo dõi danh sách làng nghề hiển thị trên bản đồ, đồng thời quản lý
            các video và tư liệu giới thiệu gắn với từng làng nghề.
          </p>
          <Link
            href="/villages"
            className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-[#E3E7E4] bg-white px-4 py-2 text-xs font-semibold text-[#143025] transition hover:bg-[#F5F6F4]"
          >
            Mở Làng nghề &amp; Video
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
