'use client';

import React from 'react';
import { AlertTriangle, Inbox, RefreshCw } from 'lucide-react';
import type { ModerationStatus, PublishStatus, UiDemoState } from '@apex/shared';

export function HeritageCard({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`rounded-2xl border border-[#E6DEC5] bg-[#FFFDF5] shadow-sm ${className}`}
    >
      {children}
    </div>
  );
}

export function PrimaryButton({
  children,
  onClick,
  disabled,
  type = 'button',
  className = '',
}: {
  children: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  type?: 'button' | 'submit';
  className?: string;
}) {
  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={`inline-flex items-center justify-center gap-2 rounded-full border border-[#D6B85A] bg-[#17634B] px-5 py-2.5 text-sm font-semibold text-[#FFFDF5] transition hover:bg-[#183F32] disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
    >
      {children}
    </button>
  );
}

export function SecondaryButton({
  children,
  onClick,
  disabled,
  type = 'button',
  className = '',
}: {
  children: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  type?: 'button' | 'submit';
  className?: string;
}) {
  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={`inline-flex items-center justify-center gap-2 rounded-full border border-[#D6B85A] bg-[#FAF6E9] px-4 py-2 text-sm font-medium text-[#183F32] transition hover:bg-[#F3EBD3] disabled:opacity-50 ${className}`}
    >
      {children}
    </button>
  );
}

export function StatusPill({
  status,
}: {
  status: PublishStatus | ModerationStatus;
}) {
  const styles: Record<string, string> = {
    PUBLISHED: 'bg-[#E6F1EC] text-[#17634B] border-[#17634B]/30',
    APPROVED: 'bg-[#E7F2F7] text-[#245A73] border-[#245A73]/30',
    DRAFT: 'bg-[#FDF3DC] text-[#C2820A] border-[#D6B85A]',
    PENDING: 'bg-[#FDF3DC] text-[#C2820A] border-[#D6B85A]',
    REVISION_REQUESTED: 'bg-[#FFF0E0] text-[#A96F4C] border-[#A96F4C]/40',
    REJECTED: 'bg-[#FCEAEA] text-[#C0392B] border-[#C0392B]/30',
  };

  const labels: Record<string, string> = {
    PUBLISHED: 'Đã xuất bản',
    APPROVED: 'Đã phê duyệt',
    DRAFT: 'Bản nháp',
    PENDING: 'Chờ duyệt',
    REVISION_REQUESTED: 'Yêu cầu sửa',
    REJECTED: 'Từ chối',
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-0.5 text-xs font-semibold ${styles[status] || styles.DRAFT}`}
    >
      {labels[status] || status}
    </span>
  );
}

export function StateContainer({
  uiState,
  onRetry,
  emptyMessage = 'Chưa có dữ liệu di sản phù hợp với bộ lọc hiện tại.',
  children,
}: {
  uiState: UiDemoState;
  onRetry: () => void;
  emptyMessage?: string;
  children: React.ReactNode;
}) {
  if (uiState === 'loading') {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((row) => (
          <div
            key={row}
            className="h-24 animate-pulse rounded-2xl border border-[#E6DEC5] bg-[#F3EBD3]/70"
          />
        ))}
      </div>
    );
  }

  if (uiState === 'empty') {
    return (
      <HeritageCard className="flex flex-col items-center justify-center p-12 text-center">
        <Inbox className="mb-3 h-10 w-10 text-[#A96F4C]" />
        <h3 className="font-heritage text-lg font-semibold text-[#183F32]">
          Không có bản ghi nào
        </h3>
        <p className="mt-1 max-w-md text-sm text-[#5C6660]">{emptyMessage}</p>
        <SecondaryButton className="mt-4" onClick={onRetry}>
          Khôi phục dữ liệu mẫu
        </SecondaryButton>
      </HeritageCard>
    );
  }

  if (uiState === 'error') {
    return (
      <HeritageCard className="flex flex-col items-center justify-center border-[#C0392B]/40 bg-[#FCEAEA]/50 p-12 text-center">
        <AlertTriangle className="mb-3 h-10 w-10 text-[#C0392B]" />
        <h3 className="font-heritage text-lg font-semibold text-[#C0392B]">
          Không thể tải dữ liệu CMS
        </h3>
        <p className="mt-1 max-w-md text-sm text-[#5C6660]">
          Đang mô phỏng trạng thái lỗi kết nối (Error State) để kiểm thử UI theo chuẩn Apex.
        </p>
        <PrimaryButton className="mt-4" onClick={onRetry}>
          <RefreshCw className="h-4 w-4" />
          Thử lại
        </PrimaryButton>
      </HeritageCard>
    );
  }

  return <>{children}</>;
}
