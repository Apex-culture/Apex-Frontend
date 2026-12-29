'use client';

import React, { useEffect, useState } from 'react';
import {
  BadgeCheck,
  ExternalLink,
  Lock,
  Search,
  ShieldAlert,
  Unlock,
  XCircle,
} from 'lucide-react';
import {
  HeritageCard,
  PrimaryButton,
  SecondaryButton,
} from '@/components/ui/Primitives';
import { useAdminStore } from '@/services/AdminStoreContext';
import {
  fetchAdminUsersApi,
  moderateAdminUserArtisanApi,
  updateAdminUserStatusApi,
  type AdminUserRecord,
  type AdminUserRole,
  type ArtisanVerificationStatus,
} from '@/services/adminUsersApi';

const ROLE_LABELS: Record<AdminUserRole, string> = {
  MEMBER: 'Thành viên',
  ARTISAN: 'Nghệ nhân',
  ADMIN: 'Quản trị viên',
};

const ROLE_BADGE_STYLES: Record<AdminUserRole, string> = {
  MEMBER: 'bg-[#F3EBD3] text-[#5E4A24] border-[#D6B85A]',
  ARTISAN: 'bg-[#E6F1EC] text-[#17634B] border-[#17634B]/30',
  ADMIN: 'bg-[#E7F2F7] text-[#245A73] border-[#245A73]/30',
};

const VERIFICATION_LABELS: Record<ArtisanVerificationStatus, string> = {
  PENDING: 'Chờ duyệt nghệ nhân',
  APPROVED: 'Nghệ nhân xác thực',
  REJECTED: 'Đã từ chối hồ sơ',
};

const VERIFICATION_STYLES: Record<ArtisanVerificationStatus, string> = {
  PENDING: 'bg-[#FDF3DC] text-[#C2820A] border-[#D6B85A]',
  APPROVED: 'bg-[#E6F1EC] text-[#17634B] border-[#17634B]/40',
  REJECTED: 'bg-[#FCEAEA] text-[#C0392B] border-[#C0392B]/30',
};

export default function AdminUsersPage() {
  const { session } = useAdminStore();

  const [users, setUsers] = useState<AdminUserRecord[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [searchInput, setSearchInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<AdminUserRole | ''>('');
  const [statusFilter, setStatusFilter] = useState<'' | 'true' | 'false'>('');
  const [verificationFilter, setVerificationFilter] = useState<
    ArtisanVerificationStatus | ''
  >('');

  const [loading, setLoading] = useState(true);
  const [actionUserId, setActionUserId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const [rejectTarget, setRejectTarget] = useState<AdminUserRecord | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');

  useEffect(() => {
    if (!session?.accessToken) return;
    let active = true;
    const token = session.accessToken;

    const load = async () => {
      try {
        const data = await fetchAdminUsersApi(token, {
          search: searchQuery,
          role: roleFilter,
          isActive: statusFilter,
          verificationStatus: verificationFilter,
          page,
          limit: 15,
        });
        if (!active) return;
        setUsers(data.items);
        setTotal(data.meta.total);
        setTotalPages(data.meta.totalPages);
      } catch (err) {
        if (!active) return;
        setFeedback({
          type: 'error',
          message:
            err instanceof Error
              ? err.message
              : 'Không thể tải danh sách tài khoản.',
        });
      } finally {
        if (active) setLoading(false);
      }
    };

    void load();
    return () => {
      active = false;
    };
  }, [
    session,
    searchQuery,
    roleFilter,
    statusFilter,
    verificationFilter,
    page,
  ]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setPage(1);
      setSearchQuery(searchInput);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const handleToggleLock = async (user: AdminUserRecord) => {
    if (!session?.accessToken) return;
    if (user.id === session.id) {
      setFeedback({
        type: 'error',
        message: 'Không thể tự khóa tài khoản của chính mình.',
      });
      return;
    }

    setActionUserId(user.id);
    setFeedback(null);
    try {
      const updated = await updateAdminUserStatusApi(
        session.accessToken,
        user.id,
        !user.isActive,
      );
      setUsers((prev) =>
        prev.map((item) => (item.id === updated.id ? updated : item)),
      );
      setFeedback({
        type: 'success',
        message: updated.isActive
          ? `Đã mở khóa tài khoản ${updated.email}.`
          : `Đã khóa tài khoản ${updated.email}.`,
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        message:
          err instanceof Error
            ? err.message
            : 'Thao tác cập nhật trạng thái thất bại.',
      });
    } finally {
      setActionUserId(null);
    }
  };

  const handleApproveArtisan = async (user: AdminUserRecord) => {
    if (!session?.accessToken) return;
    setActionUserId(user.id);
    setFeedback(null);
    try {
      const updated = await moderateAdminUserArtisanApi(
        session.accessToken,
        user.id,
        { verificationStatus: 'APPROVED' },
      );
      setUsers((prev) =>
        prev.map((item) => (item.id === updated.id ? updated : item)),
      );
      setFeedback({
        type: 'success',
        message: `Đã cấp huy hiệu "Nghệ nhân xác thực" cho ${updated.fullName}.`,
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        message:
          err instanceof Error
            ? err.message
            : 'Không thể phê duyệt nghệ nhân.',
      });
    } finally {
      setActionUserId(null);
    }
  };

  const handleConfirmReject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session?.accessToken || !rejectTarget) return;
    if (!rejectionReason.trim()) {
      setFeedback({
        type: 'error',
        message: 'Vui lòng nhập lý do từ chối hồ sơ nghệ nhân.',
      });
      return;
    }

    setActionUserId(rejectTarget.id);
    setFeedback(null);
    try {
      const updated = await moderateAdminUserArtisanApi(
        session.accessToken,
        rejectTarget.id,
        {
          verificationStatus: 'REJECTED',
          rejectionReason: rejectionReason.trim(),
        },
      );
      setUsers((prev) =>
        prev.map((item) => (item.id === updated.id ? updated : item)),
      );
      setFeedback({
        type: 'success',
        message: `Đã từ chối hồ sơ nghệ nhân của ${updated.fullName}.`,
      });
      setRejectTarget(null);
      setRejectionReason('');
    } catch (err) {
      setFeedback({
        type: 'error',
        message:
          err instanceof Error
            ? err.message
            : 'Không thể từ chối hồ sơ nghệ nhân.',
      });
    } finally {
      setActionUserId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl font-bold text-[#183F32]">
            Quản lý tài khoản & Xác thực nghệ nhân
          </h1>
          <p className="mt-1 text-sm text-[#4F6158]">
            Tra cứu tài khoản thành viên, cấp huy hiệu &ldquo;Nghệ nhân xác
            thực&rdquo; và khóa/mở khóa tài khoản vi phạm.
          </p>
        </div>
        <div className="rounded-full border border-[#D6B85A] bg-[#FAF6E9] px-4 py-1.5 text-sm font-medium text-[#183F32]">
          Tổng số: <span className="font-bold">{total}</span> tài khoản
        </div>
      </div>

      {feedback && (
        <div
          className={`flex items-center justify-between rounded-xl border px-4 py-3 text-sm ${
            feedback.type === 'success'
              ? 'border-[#17634B]/40 bg-[#E6F1EC] text-[#17634B]'
              : 'border-[#C0392B]/40 bg-[#FCEAEA] text-[#C0392B]'
          }`}
        >
          <span>{feedback.message}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-xs font-semibold underline"
          >
            Đóng
          </button>
        </div>
      )}

      <HeritageCard className="p-4">
        <div className="grid gap-3 md:grid-cols-4">
          <div className="relative md:col-span-2">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7B72]" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Tìm theo họ tên hoặc email..."
              className="w-full rounded-xl border border-[#D6B85A]/70 bg-[#FAF6E9] py-2 pl-9 pr-3 text-sm text-[#183F32] outline-none focus:border-[#17634B]"
            />
          </div>

          <select
            value={roleFilter}
            onChange={(e) => {
              setPage(1);
              setRoleFilter(e.target.value as AdminUserRole | '');
            }}
            className="rounded-xl border border-[#D6B85A]/70 bg-[#FAF6E9] px-3 py-2 text-sm text-[#183F32] outline-none focus:border-[#17634B]"
          >
            <option value="">Tất cả vai trò</option>
            <option value="MEMBER">Thành viên (MEMBER)</option>
            <option value="ARTISAN">Nghệ nhân (ARTISAN)</option>
            <option value="ADMIN">Quản trị viên (ADMIN)</option>
          </select>

          <div className="grid grid-cols-2 gap-2">
            <select
              value={statusFilter}
              onChange={(e) => {
                setPage(1);
                setStatusFilter(e.target.value as '' | 'true' | 'false');
              }}
              className="rounded-xl border border-[#D6B85A]/70 bg-[#FAF6E9] px-2.5 py-2 text-sm text-[#183F32] outline-none focus:border-[#17634B]"
            >
              <option value="">Mọi trạng thái</option>
              <option value="true">Đang hoạt động</option>
              <option value="false">Đã khóa</option>
            </select>

            <select
              value={verificationFilter}
              onChange={(e) => {
                setPage(1);
                setVerificationFilter(
                  e.target.value as ArtisanVerificationStatus | '',
                );
              }}
              className="rounded-xl border border-[#D6B85A]/70 bg-[#FAF6E9] px-2.5 py-2 text-sm text-[#183F32] outline-none focus:border-[#17634B]"
            >
              <option value="">Xác minh: Tất cả</option>
              <option value="PENDING">Chờ duyệt</option>
              <option value="APPROVED">Đã xác thực</option>
              <option value="REJECTED">Đã từ chối</option>
            </select>
          </div>
        </div>
      </HeritageCard>

      <HeritageCard className="overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-sm text-[#4F6158]">
            Đang tải danh sách tài khoản...
          </div>
        ) : users.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#4F6158]">
            Không tìm thấy tài khoản nào phù hợp với bộ lọc.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#E6DEC5] bg-[#FAF6E9] text-xs font-semibold uppercase tracking-wide text-[#4F6158]">
                  <th className="px-4 py-3">Tài khoản</th>
                  <th className="px-4 py-3">Vai trò & Hồ sơ nghệ nhân</th>
                  <th className="px-4 py-3">Trạng thái</th>
                  <th className="px-4 py-3">Ngày tạo</th>
                  <th className="px-4 py-3 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFE7CF]">
                {users.map((user) => {
                  const isSelf = user.id === session?.id;
                  const isBusy = actionUserId === user.id;
                  const profile = user.artisanProfile;

                  return (
                    <tr
                      key={user.id}
                      className="transition hover:bg-[#FAF6E9]/60"
                    >
                      <td className="px-4 py-3.5 align-top">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-[#183F32]">
                            {user.fullName}
                          </span>
                          {isSelf && (
                            <span className="rounded-full bg-[#17634B] px-2 py-0.5 text-[11px] font-medium text-white">
                              Bạn
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-[#4F6158]">
                          {user.email}
                        </div>
                        {user.phoneNumber && (
                          <div className="text-xs text-[#6B7B72]">
                            SĐT: {user.phoneNumber}
                          </div>
                        )}
                      </td>

                      <td className="px-4 py-3.5 align-top">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${ROLE_BADGE_STYLES[user.role]}`}
                          >
                            {ROLE_LABELS[user.role]}
                          </span>
                          {profile && (
                            <span
                              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium ${VERIFICATION_STYLES[profile.verificationStatus]}`}
                            >
                              {profile.verificationStatus === 'APPROVED' && (
                                <BadgeCheck className="h-3.5 w-3.5" />
                              )}
                              {VERIFICATION_LABELS[profile.verificationStatus]}
                            </span>
                          )}
                        </div>

                        {profile && (
                          <div className="mt-1.5 space-y-0.5 text-xs text-[#4F6158]">
                            <div>
                              Nghề: <strong>{profile.craftName}</strong>
                              {profile.craftVillage?.name
                                ? ` · ${profile.craftVillage.name}`
                                : ''}
                            </div>
                            {profile.businessLicenseUrl && (
                              <a
                                href={profile.businessLicenseUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 text-[#17634B] underline"
                              >
                                Xem minh chứng
                                <ExternalLink className="h-3 w-3" />
                              </a>
                            )}
                            {profile.rejectionReason && (
                              <div className="text-[#C0392B]">
                                Lý do từ chối: {profile.rejectionReason}
                              </div>
                            )}
                          </div>
                        )}
                      </td>

                      <td className="px-4 py-3.5 align-top">
                        {user.isActive ? (
                          <span className="inline-flex items-center rounded-full border border-[#17634B]/30 bg-[#E6F1EC] px-2.5 py-0.5 text-xs font-medium text-[#17634B]">
                            Đang hoạt động
                          </span>
                        ) : (
                          <span className="inline-flex items-center rounded-full border border-[#C0392B]/30 bg-[#FCEAEA] px-2.5 py-0.5 text-xs font-medium text-[#C0392B]">
                            Đã khóa
                          </span>
                        )}
                      </td>

                      <td className="px-4 py-3.5 align-top text-xs text-[#4F6158]">
                        {new Date(user.createdAt).toLocaleDateString('vi-VN')}
                      </td>

                      <td className="px-4 py-3.5 align-top text-right">
                        <div className="flex flex-wrap justify-end gap-2">
                          {user.role !== 'ADMIN' &&
                            profile?.verificationStatus !== 'APPROVED' && (
                              <PrimaryButton
                                disabled={isBusy}
                                onClick={() => void handleApproveArtisan(user)}
                                className="px-3 py-1.5 text-xs"
                              >
                                <BadgeCheck className="h-3.5 w-3.5" />
                                Duyệt Nghệ nhân
                              </PrimaryButton>
                            )}

                          {profile?.verificationStatus === 'PENDING' && (
                            <SecondaryButton
                              disabled={isBusy}
                              onClick={() => {
                                setRejectTarget(user);
                                setRejectionReason('');
                              }}
                              className="border-[#C0392B]/40 bg-[#FCEAEA] px-3 py-1.5 text-xs text-[#C0392B] hover:bg-[#F9D6D6]"
                            >
                              <XCircle className="h-3.5 w-3.5" />
                              Từ chối
                            </SecondaryButton>
                          )}

                          <SecondaryButton
                            disabled={isBusy || isSelf}
                            onClick={() => void handleToggleLock(user)}
                            className={`px-3 py-1.5 text-xs ${
                              isSelf
                                ? 'cursor-not-allowed opacity-50'
                                : user.isActive
                                  ? 'border-[#C0392B]/40 bg-[#FFFDF5] text-[#C0392B] hover:bg-[#FCEAEA]'
                                  : 'border-[#17634B]/40 bg-[#E6F1EC] text-[#17634B]'
                            }`}
                          >
                            {isSelf ? (
                              <>
                                <ShieldAlert className="h-3.5 w-3.5" />
                                Không thể tự khóa
                              </>
                            ) : user.isActive ? (
                              <>
                                <Lock className="h-3.5 w-3.5" />
                                Khóa tài khoản
                              </>
                            ) : (
                              <>
                                <Unlock className="h-3.5 w-3.5" />
                                Mở khóa
                              </>
                            )}
                          </SecondaryButton>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </HeritageCard>

      {totalPages > 1 && (
        <div className="flex items-center justify-end gap-3 text-sm">
          <SecondaryButton
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="px-3 py-1.5 text-xs"
          >
            Trang trước
          </SecondaryButton>
          <span className="text-[#4F6158]">
            Trang {page} / {totalPages}
          </span>
          <SecondaryButton
            disabled={page >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="px-3 py-1.5 text-xs"
          >
            Trang sau
          </SecondaryButton>
        </div>
      )}

      {rejectTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <HeritageCard className="w-full max-w-md p-6">
            <h2 className="font-serif text-lg font-bold text-[#183F32]">
              Từ chối hồ sơ nghệ nhân
            </h2>
            <p className="mt-1 text-xs text-[#4F6158]">
              Tài khoản: <strong>{rejectTarget.fullName}</strong> (
              {rejectTarget.email})
            </p>
            <form onSubmit={handleConfirmReject} className="mt-4 space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#183F32]">
                  Lý do từ chối *
                </label>
                <textarea
                  rows={3}
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  placeholder="Ví dụ: Ảnh minh chứng chưa rõ hoặc thiếu thông tin làng nghề..."
                  className="w-full rounded-xl border border-[#D6B85A] bg-[#FAF6E9] p-3 text-sm text-[#183F32] outline-none focus:border-[#17634B]"
                />
              </div>
              <div className="flex justify-end gap-2">
                <SecondaryButton
                  onClick={() => setRejectTarget(null)}
                  className="px-4 py-2 text-xs"
                >
                  Hủy
                </SecondaryButton>
                <PrimaryButton
                  type="submit"
                  disabled={actionUserId === rejectTarget.id}
                  className="px-4 py-2 text-xs"
                >
                  Xác nhận từ chối
                </PrimaryButton>
              </div>
            </form>
          </HeritageCard>
        </div>
      )}
    </div>
  );
}
