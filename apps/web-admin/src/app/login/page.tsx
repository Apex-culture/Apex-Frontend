'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Lock, Mail, ShieldCheck } from 'lucide-react';
import { BRAND_INFO } from '@apex/shared';
import { useAdminStore } from '@/services/AdminStoreContext';
import { HeritageCard, PrimaryButton } from '@/components/ui/Primitives';

export default function AdminLoginPage() {
  const router = useRouter();
  const { loginAdmin } = useAdminStore();
  const [email, setEmail] = useState('admin@apex-heritage.vn');
  const [password, setPassword] = useState('apex2026');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loginAdmin(email || 'admin@apex-heritage.vn');
    router.push('/');
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#FAF6E9] p-6">
      <HeritageCard className="w-full max-w-md border-[#D6B85A]/50 p-8">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-[#D6B85A] bg-[#17634B] font-heritage text-2xl font-bold text-[#D6B85A]">
            A
          </div>
          <h1 className="font-heritage text-2xl font-bold text-[#183F32]">
            {BRAND_INFO.name} — Web Admin CMS
          </h1>
          <p className="mt-1 text-sm font-medium text-[#A96F4C]">
            {BRAND_INFO.slogan}
          </p>
          <p className="mt-2 text-xs text-[#5C6660]">
            Chỉ dành cho Quản trị viên & Biên tập viên hiện trường kiểm duyệt di sản.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#183F32]">
              Email quản trị viên
            </label>
            <div className="flex items-center gap-2 rounded-xl border border-[#E6DEC5] bg-[#FAF6E9] px-3 py-2.5">
              <Mail className="h-4 w-4 text-[#17634B]" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-transparent text-sm outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#183F32]">
              Mật khẩu
            </label>
            <div className="flex items-center gap-2 rounded-xl border border-[#E6DEC5] bg-[#FAF6E9] px-3 py-2.5">
              <Lock className="h-4 w-4 text-[#17634B]" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-transparent text-sm outline-none"
              />
            </div>
          </div>

          <PrimaryButton type="submit" className="w-full py-3">
            <ShieldCheck className="h-4 w-4" />
            Đăng nhập hệ thống CMS (Demo)
          </PrimaryButton>
        </form>
      </HeritageCard>
    </div>
  );
}
