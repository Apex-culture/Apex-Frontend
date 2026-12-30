'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  BadgeCheck,
  Flag,
  Landmark,
  LayoutDashboard,
  LogOut,
  Users,
} from 'lucide-react';
import { BRAND_INFO } from '@apex/shared';
import { useAdminStore } from '@/services/AdminStoreContext';

const NAV_ITEMS = [
  { href: '/', label: 'Tổng quan', icon: LayoutDashboard },
  { href: '/artisans', label: 'Tick Nghệ nhân', icon: BadgeCheck },
  { href: '/users', label: 'Người dùng', icon: Users },
  { href: '/moderation', label: 'Báo cáo', icon: Flag },
  { href: '/villages', label: 'Làng nghề & Video', icon: Landmark },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { session, isHydrating, logoutAdmin } = useAdminStore();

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
      <div className="flex min-h-screen items-center justify-center bg-[#F5F6F4] text-sm font-medium text-[#183F32]">
        Đang xác thực phiên Quản trị viên...
      </div>
    );
  }

  const handleLogout = async () => {
    await logoutAdmin();
    router.replace('/login');
  };

  const initials = (session.name || 'AD')
    .split(' ')
    .filter(Boolean)
    .slice(-2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');

  return (
    <div className="flex min-h-screen flex-col bg-[#F5F6F4] text-[#17211C]">
      {/* Clean SaaS Topbar (Phương án 2) */}
      <header className="sticky top-0 z-30 border-b border-[#E3E7E4] bg-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5 md:px-8">
          {/* Brand + Horizontal Navigation */}
          <div className="flex min-w-0 items-center gap-6">
            <Link href="/" className="flex shrink-0 items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#143025] font-heritage text-base font-bold text-[#F3E6C3]">
                A
              </div>
              <span className="hidden text-sm font-bold tracking-tight text-[#143025] sm:inline">
                {BRAND_INFO.name} Admin
              </span>
            </Link>

            <nav className="flex items-center gap-1 overflow-x-auto">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active =
                  item.href === '/'
                    ? pathname === '/'
                    : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                      active
                        ? 'bg-[#E8F4EF] text-[#17634B]'
                        : 'text-[#5A6761] hover:bg-[#F5F6F4] hover:text-[#143025]'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Right User Menu */}
          <div className="flex shrink-0 items-center gap-3">
            <div className="hidden items-center gap-2 sm:flex">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#143025] text-xs font-bold text-white">
                {initials || 'AD'}
              </div>
              <div className="leading-tight">
                <p className="max-w-[140px] truncate text-xs font-semibold text-[#143025]">
                  {session.name}
                </p>
                <p className="max-w-[140px] truncate text-[11px] text-[#64736B]">
                  {session.email}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => void handleLogout()}
              className="flex items-center gap-1.5 rounded-lg border border-[#E3E7E4] bg-white px-3 py-1.5 text-xs font-semibold text-[#5A6761] transition hover:border-[#C0392B]/40 hover:bg-[#FDECEC] hover:text-[#C0392B]"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Đăng xuất</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-5 py-6 md:px-8">
        {children}
      </main>
    </div>
  );
}
