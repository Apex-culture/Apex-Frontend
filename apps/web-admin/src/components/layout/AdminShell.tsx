'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  BookOpen,
  CheckCircle2,
  Landmark,
  LayoutDashboard,
  LogOut,
  ShieldCheck,
  UserCircle2,
  UserCog,
  Users,
} from 'lucide-react';
import { BRAND_INFO, type UiDemoState } from '@apex/shared';
import { useAdminStore } from '@/services/AdminStoreContext';

const NAV_ITEMS = [
  { href: '/', label: 'Tổng quan CMS', icon: LayoutDashboard },
  { href: '/moderation', label: 'Duyệt đóng góp', icon: CheckCircle2 },
  { href: '/users', label: 'Quản lý tài khoản', icon: UserCog },
  { href: '/artisans', label: 'Nghệ nhân (Assisted)', icon: Users },
  { href: '/villages', label: 'Làng nghề & Nguồn', icon: Landmark },
  { href: '/quizzes', label: 'Thuật ngữ & Quiz', icon: BookOpen },
];

const UI_STATES: Array<{ value: UiDemoState; label: string }> = [
  { value: 'loaded', label: 'Loaded' },
  { value: 'loading', label: 'Loading' },
  { value: 'empty', label: 'Empty' },
  { value: 'error', label: 'Error' },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { session, isHydrating, logoutAdmin, uiState, setUiState, contributions } =
    useAdminStore();

  useEffect(() => {
    if (pathname !== '/login' && !isHydrating && !session) {
      router.replace('/login');
    }
  }, [isHydrating, pathname, router, session]);

  if (pathname === '/login') {
    return <>{children}</>;
  }

  if (isHydrating || !session) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FAF6E9] text-sm font-medium text-[#183F32]">
        Đang xác thực phiên Quản trị viên...
      </div>
    );
  }

  const handleLogout = async () => {
    await logoutAdmin();
    router.replace('/login');
  };

  const pendingCount = contributions.filter(
    (c) => c.status === 'PENDING' || c.status === 'REVISION_REQUESTED'
  ).length;

  return (
    <div className="flex min-h-screen bg-[#FAF6E9]">
      {/* Sidebar Imperial Jade */}
      <aside className="flex w-68 shrink-0 flex-col border-r border-[#D6B85A]/30 bg-[#183F32] text-[#FFFDF5]">
        <div className="border-b border-[#D6B85A]/25 px-6 py-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#D6B85A] bg-[#17634B] font-heritage text-xl font-bold text-[#D6B85A]">
              A
            </div>
            <div>
              <p className="font-heritage text-xl font-bold tracking-wide text-[#FFFDF5]">
                {BRAND_INFO.name} CMS
              </p>
              <p className="text-[11px] text-[#D6B85A]">{BRAND_INFO.slogan}</p>
            </div>
          </div>
          <div className="mt-4 rounded-xl border border-[#D6B85A]/30 bg-[#17634B]/60 px-3 py-2 text-xs text-[#FAF6E9]">
            <div className="flex items-center gap-1.5 font-semibold text-[#D6B85A]">
              <ShieldCheck className="h-3.5 w-3.5" />
              Định vị Phi thương mại
            </div>
            <p className="mt-0.5 text-[11px] opacity-90">
              Bắt buộc xác thực đồng thuận (consent_verified) trước khi xuất bản.
            </p>
          </div>
        </div>

        <nav className="flex-1 space-y-1.5 px-3 py-5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center justify-between rounded-xl px-4 py-3 text-sm font-medium transition ${
                  active
                    ? 'border border-[#D6B85A]/60 bg-[#17634B] text-[#FFFDF5] shadow-sm'
                    : 'text-[#FAF6E9]/80 hover:bg-[#17634B]/40 hover:text-[#FFFDF5]'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-4 w-4 text-[#D6B85A]" />
                  {item.label}
                </span>
                {item.href === '/moderation' && pendingCount > 0 && (
                  <span className="rounded-full bg-[#D6B85A] px-2 py-0.5 text-xs font-bold text-[#183F32]">
                    {pendingCount}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-[#D6B85A]/20 p-4">
          <div className="mb-3 rounded-xl bg-[#17634B]/40 px-3 py-2.5 text-xs">
            <p className="font-semibold text-[#FFFDF5]">
              {session?.name ?? 'Chưa đăng nhập'}
            </p>
            <p className="text-[#FAF6E9]/70">{session?.email ?? 'Admin Demo'}</p>
          </div>
          <button
            type="button"
            onClick={() => void handleLogout()}
            className="flex w-full items-center justify-center gap-2 rounded-full border border-[#D6B85A]/40 px-3 py-2 text-xs font-medium text-[#FAF6E9] transition hover:bg-[#17634B]"
          >
            <LogOut className="h-3.5 w-3.5" />
            Đăng xuất CMS
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex flex-1 flex-col">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E6DEC5] bg-[#FFFDF5] px-8 py-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#A96F4C]">
              Cổng Quản trị Di sản · Chỉ dành cho Admin
            </p>
            <h1 className="font-heritage text-xl font-bold text-[#183F32]">
              Hệ thống Assisted CMS & Kiểm duyệt Đồng thuận
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* 4-State UI Demo Switcher */}
            <div className="flex items-center gap-2 rounded-full border border-[#E6DEC5] bg-[#FAF6E9] p-1">
              <span className="pl-2.5 text-xs font-medium text-[#5C6660]">
                Test 4 trạng thái UI:
              </span>
              {UI_STATES.map((st) => (
                <button
                  key={st.value}
                  type="button"
                  onClick={() => setUiState(st.value)}
                  className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                    uiState === st.value
                      ? 'bg-[#17634B] text-[#FFFDF5]'
                      : 'text-[#183F32] hover:bg-[#F3EBD3]'
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>

            {/* Top-Right Username & Log Out */}
            <div className="flex items-center gap-2 rounded-full border border-[#E6DEC5] bg-[#FAF6E9] py-1 pl-3 pr-1.5">
              <UserCircle2 className="h-4 w-4 text-[#17634B]" />
              <span className="max-w-[160px] truncate text-xs font-semibold text-[#183F32]">
                {session.name}
              </span>
              <button
                type="button"
                onClick={() => void handleLogout()}
                className="flex items-center gap-1.5 rounded-full border border-[#C0392B]/40 bg-[#C0392B]/10 px-3 py-1 text-xs font-semibold text-[#C0392B] transition hover:bg-[#C0392B] hover:text-[#FFFDF5]"
              >
                <LogOut className="h-3.5 w-3.5" />
                Đăng xuất
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 p-8">{children}</main>
      </div>
    </div>
  );
}
