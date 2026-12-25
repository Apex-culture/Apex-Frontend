'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  AlertCircle,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
} from 'lucide-react';
import { BRAND_INFO } from '@apex/shared';
import { useAdminStore } from '@/services/AdminStoreContext';
import { HeritageCard, PrimaryButton } from '@/components/ui/Primitives';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MEMBER_HOME_URL =
  process.env.NEXT_PUBLIC_APP_HOME_URL || 'http://localhost:8081';

export default function AdminLoginPage() {
  const router = useRouter();
  const { loginAdmin } = useAdminStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [nonAdminRole, setNonAdminRole] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedEmail = email.trim();
    if (!EMAIL_REGEX.test(trimmedEmail)) {
      setError('Vui lòng nhập địa chỉ email hợp lệ.');
      setNonAdminRole(null);
      return;
    }
    if (password.length < 8) {
      setError('Mật khẩu cần tối thiểu 8 ký tự.');
      setNonAdminRole(null);
      return;
    }

    setError(null);
    setNonAdminRole(null);
    setIsSubmitting(true);

    const result = await loginAdmin(trimmedEmail, password);
    setIsSubmitting(false);

    if (result.ok) {
      router.replace('/');
      return;
    }

    if (result.role && result.role !== 'ADMIN') {
      setNonAdminRole(result.role);
    }
    setError(result.error ?? 'Đăng nhập không thành công. Vui lòng thử lại.');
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
            Chỉ dành cho Quản trị viên hệ thống kiểm duyệt di sản.
          </p>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
          <div>
            <label
              htmlFor="admin-email"
              className="mb-1.5 block text-xs font-semibold text-[#183F32]"
            >
              Email quản trị viên
            </label>
            <div className="flex items-center gap-2 rounded-xl border border-[#E6DEC5] bg-[#FAF6E9] px-3 py-2.5 focus-within:border-[#17634B]">
              <Mail className="h-4 w-4 shrink-0 text-[#17634B]" />
              <input
                id="admin-email"
                type="email"
                required
                autoComplete="email"
                placeholder="admin@apex-heritage.vn"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError(null);
                }}
                className="w-full bg-transparent text-sm text-[#1F2937] outline-none placeholder:text-[#5C6660]/70"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="mb-1.5 block text-xs font-semibold text-[#183F32]"
            >
              Mật khẩu
            </label>
            <div className="flex items-center gap-2 rounded-xl border border-[#E6DEC5] bg-[#FAF6E9] px-3 py-2.5 focus-within:border-[#17634B]">
              <Lock className="h-4 w-4 shrink-0 text-[#17634B]" />
              <input
                id="admin-password"
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="current-password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (error) setError(null);
                }}
                className="w-full bg-transparent text-sm text-[#1F2937] outline-none placeholder:text-[#5C6660]/70"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                className="text-[#5C6660] transition hover:text-[#183F32]"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          {error && (
            <div className="rounded-xl border border-[#C0392B]/30 bg-[#C0392B]/10 p-3 text-xs text-[#C0392B]">
              <div className="flex items-start gap-2">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <div className="space-y-1.5">
                  <p className="font-medium leading-relaxed">{error}</p>
                  {nonAdminRole && (
                    <a
                      href={MEMBER_HOME_URL}
                      className="inline-block font-semibold text-[#17634B] underline underline-offset-2"
                    >
                      Chuyển sang Trang chủ Người dùng →
                    </a>
                  )}
                </div>
              </div>
            </div>
          )}

          <PrimaryButton
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Đang xác thực...
              </>
            ) : (
              <>
                <ShieldCheck className="h-4 w-4" />
                Đăng nhập
              </>
            )}
          </PrimaryButton>
        </form>
      </HeritageCard>
    </div>
  );
}
