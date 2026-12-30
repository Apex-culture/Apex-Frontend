'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  BadgeCheck,
  Check,
  Clock,
  ExternalLink,
  Image as ImageIcon,
  X,
} from 'lucide-react';
import {
  listAdminArtisansApi,
  moderateAdminArtisanApi,
  type AdminArtisanRequestDto,
  type ProofTypeDto,
  type VerificationStatusDto,
} from '@/services/adminApi';
import { useAdminStore } from '@/services/AdminStoreContext';

const TABS: Array<{ value: VerificationStatusDto; label: string }> = [
  { value: 'PENDING', label: 'Chờ duyệt' },
  { value: 'APPROVED', label: 'Đã cấp tick' },
  { value: 'REJECTED', label: 'Từ chối' },
];

const PROOF_TYPE_LABEL: Record<ProofTypeDto, string> = {
  WORKSHOP_PHOTO: 'Ảnh xưởng + SĐT',
  CERTIFICATE: 'Chứng nhận nghề',
  BUSINESS_LICENSE: 'Giấy ĐKKD',
};

function isRemoteImage(url?: string | null): boolean {
  if (!url) return false;
  return url.startsWith('http://') || url.startsWith('https://');
}

export default function ArtisanVerificationQueuePage() {
  const { session } = useAdminStore();
  const [statusFilter, setStatusFilter] =
    useState<VerificationStatusDto>('PENDING');
  const [items, setItems] = useState<AdminArtisanRequestDto[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const loadQueue = useCallback(
    async (status: VerificationStatusDto) => {
      setLoading(true);
      setError(null);
      try {
        const data = await listAdminArtisansApi(status, session?.accessToken);
        setItems(data);
        setSelectedId((prev) =>
          prev && data.some((d) => d.id === prev) ? prev : (data[0]?.id ?? null)
        );
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : 'Không thể tải danh sách hồ sơ xác thực Nghệ nhân.'
        );
      } finally {
        setLoading(false);
      }
    },
    [session?.accessToken]
  );

  useEffect(() => {
    void loadQueue(statusFilter);
  }, [loadQueue, statusFilter]);

  const selected = items.find((i) => i.id === selectedId) ?? null;

  const handleModerate = async (decision: 'APPROVED' | 'REJECTED') => {
    if (!selected) return;
    if (decision === 'REJECTED' && !rejectionReason.trim()) {
      setError('Vui lòng nhập lý do từ chối để người dùng biết cách bổ sung.');
      return;
    }

    setError(null);
    setNotice(null);
    setSubmitting(true);
    try {
      await moderateAdminArtisanApi(
        selected.id,
        decision,
        decision === 'REJECTED' ? rejectionReason.trim() : undefined,
        session?.accessToken
      );
      setRejectionReason('');
      setNotice(
        decision === 'APPROVED'
          ? `Đã duyệt cấp tick Nghệ nhân cho ${selected.user.fullName}.`
          : `Đã từ chối hồ sơ của ${selected.user.fullName}.`
      );
      await loadQueue(statusFilter);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Xử lý hồ sơ thất bại.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-[#143025]">
            Duyệt tick Nghệ nhân
          </h1>
          <p className="mt-1 text-sm text-[#64736B]">
            Xem minh chứng xưởng nghề / chứng nhận và duyệt cấp huy hiệu xác
            thực cho tài khoản người dùng.
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-lg border border-[#E3E7E4] bg-white p-1">
          {TABS.map((tab) => {
            const active = statusFilter === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                onClick={() => {
                  setStatusFilter(tab.value);
                  setRejectionReason('');
                  setNotice(null);
                }}
                className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition ${
                  active
                    ? 'bg-[#143025] text-white'
                    : 'text-[#5A6761] hover:bg-[#F5F6F4]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-[#C0392B]/25 bg-[#FDECEC] px-4 py-3 text-sm text-[#C0392B]">
          {error}
        </div>
      )}
      {notice && (
        <div className="rounded-xl border border-[#17634B]/25 bg-[#E8F4EF] px-4 py-3 text-sm font-medium text-[#17634B]">
          {notice}
        </div>
      )}

      {loading ? (
        <div className="rounded-xl border border-[#E3E7E4] bg-white p-10 text-center text-sm text-[#64736B]">
          Đang tải danh sách hồ sơ...
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-xl border border-[#E3E7E4] bg-white p-12 text-center">
          <BadgeCheck className="mx-auto h-8 w-8 text-[#B9C5BE]" />
          <p className="mt-2 text-sm font-semibold text-[#143025]">
            Không có hồ sơ nào trong mục này
          </p>
          <p className="mt-1 text-xs text-[#64736B]">
            Khi người dùng gửi yêu cầu cấp tick Nghệ nhân từ app, hồ sơ sẽ xuất
            hiện tại đây.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Left Queue */}
          <div className="space-y-2.5 lg:col-span-5">
            {items.map((item) => {
              const active = item.id === selectedId;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(item.id);
                    setRejectionReason('');
                    setError(null);
                  }}
                  className={`w-full rounded-xl border bg-white p-4 text-left transition ${
                    active
                      ? 'border-[#17634B] ring-2 ring-[#17634B]/15'
                      : 'border-[#E3E7E4] hover:border-[#B9C5BE]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-[#9A7A3A]">
                      {item.proofType
                        ? PROOF_TYPE_LABEL[item.proofType]
                        : 'Minh chứng'}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold ${
                        item.verificationStatus === 'PENDING'
                          ? 'bg-[#FEF3C7] text-[#92400E]'
                          : item.verificationStatus === 'APPROVED'
                            ? 'bg-[#E8F4EF] text-[#17634B]'
                            : 'bg-[#FDECEC] text-[#C0392B]'
                      }`}
                    >
                      {item.verificationStatus === 'PENDING' ? (
                        <>
                          <Clock className="h-3 w-3" /> Chờ duyệt
                        </>
                      ) : item.verificationStatus === 'APPROVED' ? (
                        <>
                          <Check className="h-3 w-3" /> Đã cấp tick
                        </>
                      ) : (
                        <>
                          <X className="h-3 w-3" /> Từ chối
                        </>
                      )}
                    </span>
                  </div>
                  <p className="mt-1.5 font-semibold text-[#143025]">
                    {item.user.fullName}
                  </p>
                  <p className="mt-0.5 text-xs text-[#64736B]">
                    {item.craftVillage?.name ?? item.craftName}
                    {typeof item.yearsOfExperience === 'number'
                      ? ` · ${item.yearsOfExperience} năm`
                      : ''}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Right Review Pane */}
          <div className="lg:col-span-7">
            {selected && (
              <div className="space-y-4 rounded-xl border border-[#E3E7E4] bg-white p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs text-[#64736B]">
                      Gửi lúc{' '}
                      {new Date(selected.createdAt).toLocaleString('vi-VN')}
                    </p>
                    <h2 className="mt-0.5 text-lg font-bold text-[#143025]">
                      {selected.user.fullName}
                    </h2>
                    <p className="text-xs text-[#64736B]">
                      {selected.user.email}
                      {selected.user.phoneNumber
                        ? ` · ${selected.user.phoneNumber}`
                        : ''}
                    </p>
                  </div>
                  {!selected.craftVillage && (
                    <span className="rounded-full bg-[#FEF3C7] px-2.5 py-1 text-xs font-bold text-[#92400E]">
                      Đề xuất làng nghề mới
                    </span>
                  )}
                </div>

                {/* Proof Preview */}
                {isRemoteImage(selected.businessLicenseUrl) ? (
                  <div className="overflow-hidden rounded-xl border border-[#E3E7E4] bg-[#F5F6F4]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={selected.businessLicenseUrl ?? ''}
                      alt="Minh chứng Nghệ nhân"
                      className="h-56 w-full object-cover"
                    />
                    <div className="flex items-center justify-between px-3 py-2 text-xs">
                      <span className="truncate text-[#64736B]">
                        {selected.businessLicenseUrl}
                      </span>
                      <a
                        href={selected.businessLicenseUrl ?? '#'}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex shrink-0 items-center gap-1 font-semibold text-[#17634B] hover:underline"
                      >
                        Mở ảnh <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-3 rounded-xl border border-dashed border-[#CBD2CE] bg-[#FAFBF9] p-4 text-xs text-[#5A6761]">
                    <ImageIcon className="h-5 w-5 shrink-0 text-[#8B9891]" />
                    <div className="min-w-0">
                      <p className="font-semibold text-[#143025]">
                        Tệp đính kèm:{' '}
                        {selected.businessLicenseUrl || 'Chưa có tệp'}
                      </p>
                      <p className="mt-0.5">
                        (Bản ghi cũ chỉ lưu tên file. Hồ sơ mới gửi sau khi cấu
                        hình Cloudinary sẽ hiển thị ảnh trực tiếp tại đây.)
                      </p>
                    </div>
                  </div>
                )}

                {/* Details Grid */}
                <div className="grid grid-cols-1 gap-3 rounded-xl border border-[#E3E7E4] bg-[#FAFBF9] p-4 text-xs sm:grid-cols-2">
                  <div>
                    <span className="block text-[#64736B]">Làng nghề</span>
                    <strong className="text-[#143025]">
                      {selected.craftVillage
                        ? `${selected.craftVillage.name} (${selected.craftVillage.province})`
                        : selected.craftName}
                    </strong>
                  </div>
                  <div>
                    <span className="block text-[#64736B]">Loại minh chứng</span>
                    <strong className="text-[#143025]">
                      {selected.proofType
                        ? PROOF_TYPE_LABEL[selected.proofType]
                        : 'Ảnh xưởng + SĐT'}
                    </strong>
                  </div>
                  <div>
                    <span className="block text-[#64736B]">Thâm niên</span>
                    <strong className="text-[#143025]">
                      {typeof selected.yearsOfExperience === 'number'
                        ? `${selected.yearsOfExperience} năm`
                        : '—'}
                    </strong>
                  </div>
                  <div>
                    <span className="block text-[#64736B]">Địa chỉ xưởng</span>
                    <strong className="text-[#143025]">
                      {selected.workshopAddress || '—'}
                    </strong>
                  </div>
                </div>

                {selected.verificationStatus === 'PENDING' ? (
                  <div className="space-y-3 border-t border-[#E3E7E4] pt-4">
                    <textarea
                      value={rejectionReason}
                      onChange={(e) => setRejectionReason(e.target.value)}
                      rows={2}
                      placeholder="Nhập lý do từ chối (bắt buộc nếu bấm Từ chối)..."
                      className="w-full rounded-lg border border-[#E3E7E4] bg-[#FAFBF9] p-3 text-sm outline-none focus:border-[#17634B]"
                    />
                    <div className="flex flex-wrap gap-2.5">
                      <button
                        type="button"
                        disabled={submitting}
                        onClick={() => void handleModerate('APPROVED')}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#17634B] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#124F3C] disabled:opacity-60"
                      >
                        <Check className="h-3.5 w-3.5" />
                        Duyệt cấp tick Nghệ nhân
                      </button>
                      <button
                        type="button"
                        disabled={submitting}
                        onClick={() => void handleModerate('REJECTED')}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#C0392B]/40 bg-[#FDECEC] px-4 py-2 text-xs font-bold text-[#C0392B] transition hover:bg-[#C0392B] hover:text-white disabled:opacity-60"
                      >
                        <X className="h-3.5 w-3.5" />
                        Từ chối hồ sơ
                      </button>
                    </div>
                  </div>
                ) : selected.verificationStatus === 'REJECTED' ? (
                  <div className="rounded-lg border border-[#C0392B]/25 bg-[#FDECEC] px-4 py-3 text-xs text-[#C0392B]">
                    <strong>Lý do từ chối:</strong>{' '}
                    {selected.rejectionReason || 'Chưa ghi lý do.'}
                  </div>
                ) : (
                  <div className="rounded-lg bg-[#E8F4EF] px-4 py-3 text-xs font-semibold text-[#17634B]">
                    ✓ Đã cấp tick xác thực Nghệ nhân
                    {selected.verifiedAt
                      ? ` vào ${new Date(selected.verifiedAt).toLocaleString('vi-VN')}`
                      : ''}
                    .
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
