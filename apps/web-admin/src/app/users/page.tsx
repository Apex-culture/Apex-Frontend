'use client';

import React, { useEffect, useState } from 'react';
import { BadgeCheck, Lock, Search, Unlock } from 'lucide-react';
import {
  listAdminUsersApi,
  updateAdminUserStatusApi,
  type AdminUserDto,
} from '@/services/adminApi';
import { useAdminStore } from '@/services/AdminStoreContext';

export default function UsersManagementPage() {
  const { session } = useAdminStore();
  const [users, setUsers] = useState<AdminUserDto[]>([]);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('ALL');
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const timer = setTimeout(() => {
      void (async () => {
        try {
          const data = await listAdminUsersApi(
            { search, filter, role: roleFilter },
            session?.accessToken
          );
          if (!active) return;
          setError(null);
          setUsers(data);
        } catch (err) {
          if (!active) return;
          setError(
            err instanceof Error
              ? err.message
              : 'Không thể tải danh sách người dùng.'
          );
        } finally {
          if (active) setLoading(false);
        }
      })();
    }, 200);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [filter, roleFilter, search, session]);

  const handleToggleStatus = async (user: AdminUserDto) => {
    if (user.id === session?.id) {
      setError('Không thể tự khóa tài khoản của chính mình.');
      return;
    }
    setBusyId(user.id);
    setError(null);
    try {
      const updated = await updateAdminUserStatusApi(
        user.id,
        !user.isActive,
        session?.accessToken
      );
      setUsers((prev) =>
        prev.map((u) => (u.id === user.id ? { ...u, isActive: updated.isActive } : u))
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Cập nhật trạng thái thất bại.'
      );
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold tracking-tight text-[#143025]">
          Quản lý Người dùng
        </h1>
        <p className="mt-1 text-sm text-[#64736B]">
          Theo dõi toàn bộ tài khoản, trạng thái tick Nghệ nhân và khóa / mở
          khóa tài khoản vi phạm.
        </p>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-[#E3E7E4] bg-white p-3.5">
        <div className="relative min-w-[220px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8B9891]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm theo họ tên hoặc email..."
            className="h-9 w-full rounded-lg border border-[#E3E7E4] bg-[#F5F6F4] pl-9 pr-3 text-sm outline-none focus:border-[#17634B] focus:bg-white"
          />
        </div>

        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="h-9 rounded-lg border border-[#E3E7E4] bg-[#F5F6F4] px-3 text-xs font-semibold text-[#143025] outline-none focus:border-[#17634B]"
        >
          <option value="ALL">Tất cả vai trò</option>
          <option value="MEMBER">MEMBER</option>
          <option value="ARTISAN">ARTISAN</option>
          <option value="ADMIN">ADMIN</option>
        </select>

        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="h-9 rounded-lg border border-[#E3E7E4] bg-[#F5F6F4] px-3 text-xs font-semibold text-[#143025] outline-none focus:border-[#17634B]"
        >
          <option value="ALL">Tất cả trạng thái</option>
          <option value="VERIFIED">Đã có tick Nghệ nhân</option>
          <option value="PENDING">Đang chờ duyệt tick</option>
          <option value="LOCKED">Đang bị khóa</option>
        </select>
      </div>

      {error && (
        <div className="rounded-xl border border-[#C0392B]/25 bg-[#FDECEC] px-4 py-3 text-sm text-[#C0392B]">
          {error}
        </div>
      )}

      {/* Table */}
      <div className="overflow-x-auto rounded-xl border border-[#E3E7E4] bg-white">
        <table className="w-full min-w-[680px] text-left text-xs">
          <thead className="border-b border-[#E3E7E4] bg-[#FAFBF9] uppercase text-[#64736B]">
            <tr>
              <th className="px-4 py-3 font-semibold">Người dùng</th>
              <th className="px-4 py-3 font-semibold">Role</th>
              <th className="px-4 py-3 font-semibold">Tick Nghệ nhân</th>
              <th className="px-4 py-3 font-semibold">Trạng thái</th>
              <th className="px-4 py-3 font-semibold">Ngày tạo</th>
              <th className="px-4 py-3 text-right font-semibold">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EEF1EF]">
            {loading ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-10 text-center text-sm text-[#64736B]"
                >
                  Đang tải danh sách người dùng...
                </td>
              </tr>
            ) : users.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-10 text-center text-sm text-[#64736B]"
                >
                  Không tìm thấy người dùng phù hợp.
                </td>
              </tr>
            ) : (
              users.map((user) => (
                <tr key={user.id} className="hover:bg-[#FAFBF9]">
                  <td className="px-4 py-3">
                    <div className="font-semibold text-[#143025]">
                      {user.fullName}
                    </div>
                    <div className="text-[11px] text-[#64736B]">
                      {user.email}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${
                        user.role === 'ADMIN'
                          ? 'bg-[#143025] text-[#F3E6C3]'
                          : 'bg-[#F5F6F4] text-[#5A6761]'
                      }`}
                    >
                      {user.role}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    {user.isVerifiedArtisan ||
                    user.artisanTickStatus === 'APPROVED' ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#E8F4EF] px-2.5 py-0.5 font-bold text-[#17634B]">
                        <BadgeCheck className="h-3.5 w-3.5" />
                        Đã xác thực
                      </span>
                    ) : user.artisanTickStatus === 'PENDING' ? (
                      <span className="rounded-full bg-[#FEF3C7] px-2.5 py-0.5 font-bold text-[#92400E]">
                        Chờ duyệt
                      </span>
                    ) : user.artisanTickStatus === 'REJECTED' ? (
                      <span className="rounded-full bg-[#FDECEC] px-2.5 py-0.5 font-bold text-[#C0392B]">
                        Từ chối
                      </span>
                    ) : (
                      <span className="text-[#8B9891]">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`font-semibold ${
                        user.isActive ? 'text-[#17634B]' : 'text-[#C0392B]'
                      }`}
                    >
                      {user.isActive ? 'Hoạt động' : 'Đã khóa'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-[#64736B]">
                    {new Date(user.createdAt).toLocaleDateString('vi-VN')}
                  </td>
                  <td className="px-4 py-3 text-right">
                    {user.id === session?.id ? (
                      <span className="text-[#8B9891]">Tài khoản của bạn</span>
                    ) : user.role === 'ADMIN' ? (
                      <span className="text-[#8B9891]">Bảo vệ</span>
                    ) : (
                      <button
                        type="button"
                        disabled={busyId === user.id}
                        onClick={() => void handleToggleStatus(user)}
                        className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 font-semibold transition disabled:opacity-60 ${
                          user.isActive
                            ? 'border-[#E3E7E4] text-[#5A6761] hover:border-[#C0392B]/40 hover:bg-[#FDECEC] hover:text-[#C0392B]'
                            : 'border-[#17634B]/40 bg-[#E8F4EF] text-[#17634B] hover:bg-[#17634B] hover:text-white'
                        }`}
                      >
                        {user.isActive ? (
                          <>
                            <Lock className="h-3 w-3" /> Khóa
                          </>
                        ) : (
                          <>
                            <Unlock className="h-3 w-3" /> Mở khóa
                          </>
                        )}
                      </button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
