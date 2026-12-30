'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ExternalLink, Film, Image as ImageIcon, Landmark, MapPin } from 'lucide-react';
import {
  listAdminVillageMediaApi,
  listAdminVillagesApi,
  updateAdminVillageMediaStatusApi,
  type AdminVillageDto,
  type AdminVillageMediaDto,
} from '@/services/adminApi';
import { useAdminStore } from '@/services/AdminStoreContext';

function regionLabel(region: AdminVillageDto['region']): string {
  if (region === 'NORTH') return 'Miền Bắc';
  if (region === 'CENTRAL') return 'Miền Trung';
  return 'Miền Nam';
}

export default function VillagesAndVideosPage() {
  const { session } = useAdminStore();
  const [subtab, setSubtab] = useState<'villages' | 'videos' | 'images'>(
    'villages'
  );
  const [villages, setVillages] = useState<AdminVillageDto[]>([]);
  const [media, setMedia] = useState<AdminVillageMediaDto[]>([]);
  const [villageFilter, setVillageFilter] = useState<string>('ALL');
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [villageRows, mediaRows] = await Promise.all([
        listAdminVillagesApi(session?.accessToken),
        listAdminVillageMediaApi(undefined, session?.accessToken),
      ]);
      setVillages(Array.isArray(villageRows) ? villageRows : []);
      setMedia(Array.isArray(mediaRows) ? mediaRows : []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Không thể tải dữ liệu làng nghề & media từ máy chủ.'
      );
    } finally {
      setLoading(false);
    }
  }, [session?.accessToken]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const videos = useMemo(
    () =>
      media.filter(
        (m) =>
          m.mediaType === 'VIDEO' &&
          (villageFilter === 'ALL' || m.villageId === villageFilter)
      ),
    [media, villageFilter]
  );

  const images = useMemo(
    () =>
      media.filter(
        (m) =>
          m.mediaType === 'IMAGE' &&
          (villageFilter === 'ALL' || m.villageId === villageFilter)
      ),
    [media, villageFilter]
  );

  const totalVideos = useMemo(
    () => media.filter((m) => m.mediaType === 'VIDEO').length,
    [media]
  );
  const totalImages = useMemo(
    () => media.filter((m) => m.mediaType === 'IMAGE').length,
    [media]
  );

  const mediaCountByVillage = useMemo(() => {
    const map = new Map<string, { videos: number; images: number }>();
    for (const item of media) {
      const cur = map.get(item.villageId) ?? { videos: 0, images: 0 };
      if (item.mediaType === 'VIDEO') cur.videos += 1;
      else cur.images += 1;
      map.set(item.villageId, cur);
    }
    return map;
  }, [media]);

  const handleToggleMedia = async (item: AdminVillageMediaDto) => {
    setBusyId(item.id);
    setError(null);
    try {
      const updated = await updateAdminVillageMediaStatusApi(
        item.id,
        !item.isActive,
        session?.accessToken
      );
      setMedia((prev) =>
        prev.map((m) =>
          m.id === item.id ? { ...m, isActive: updated.isActive } : m
        )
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
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-[#143025]">
            Làng nghề, Ảnh &amp; Video tư liệu
          </h1>
          <p className="mt-1 text-sm text-[#64736B]">
            Dữ liệu thật từ PostgreSQL &amp; Cloudinary — hiển thị đồng bộ trên
            cả Web Admin và ứng dụng Mobile.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 rounded-lg border border-[#E3E7E4] bg-white p-1">
          <button
            type="button"
            onClick={() => setSubtab('villages')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-semibold transition ${
              subtab === 'villages'
                ? 'bg-[#143025] text-white'
                : 'text-[#5A6761] hover:bg-[#F5F6F4]'
            }`}
          >
            <Landmark className="h-3.5 w-3.5" />
            Làng nghề ({villages.length})
          </button>
          <button
            type="button"
            onClick={() => setSubtab('videos')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-semibold transition ${
              subtab === 'videos'
                ? 'bg-[#143025] text-white'
                : 'text-[#5A6761] hover:bg-[#F5F6F4]'
            }`}
          >
            <Film className="h-3.5 w-3.5" />
            Video ({totalVideos})
          </button>
          <button
            type="button"
            onClick={() => setSubtab('images')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-semibold transition ${
              subtab === 'images'
                ? 'bg-[#143025] text-white'
                : 'text-[#5A6761] hover:bg-[#F5F6F4]'
            }`}
          >
            <ImageIcon className="h-3.5 w-3.5" />
            Ảnh Cloudinary ({totalImages})
          </button>
        </div>
      </div>

      {subtab !== 'villages' && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E3E7E4] bg-white px-4 py-3">
          <span className="text-xs font-semibold text-[#5A6761]">
            Lọc theo làng nghề:
          </span>
          <select
            value={villageFilter}
            onChange={(e) => setVillageFilter(e.target.value)}
            className="h-9 rounded-lg border border-[#E3E7E4] bg-[#F5F6F4] px-3 text-xs font-semibold text-[#143025] outline-none"
          >
            <option value="ALL">Tất cả làng nghề ({villages.length})</option>
            {villages.map((v) => (
              <option key={v.id} value={v.id}>
                {v.name}
              </option>
            ))}
          </select>
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-[#C0392B]/25 bg-[#FDECEC] px-4 py-3 text-sm text-[#C0392B]">
          {error}
        </div>
      )}

      {loading ? (
        <div className="rounded-xl border border-[#E3E7E4] bg-white p-12 text-center text-sm text-[#64736B]">
          Đang tải dữ liệu làng nghề &amp; media...
        </div>
      ) : subtab === 'villages' ? (
        <div className="overflow-x-auto rounded-xl border border-[#E3E7E4] bg-white">
          <table className="w-full min-w-[680px] text-left text-xs">
            <thead className="border-b border-[#E3E7E4] bg-[#FAFBF9] uppercase text-[#64736B]">
              <tr>
                <th className="px-4 py-3 font-semibold">Làng nghề</th>
                <th className="px-4 py-3 font-semibold">Khu vực</th>
                <th className="px-4 py-3 font-semibold">Tư liệu thực tế</th>
                <th className="px-4 py-3 font-semibold">Trạng thái</th>
                <th className="px-4 py-3 text-right font-semibold">Xem nhanh</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF1EF]">
              {villages.map((v) => {
                const counts = mediaCountByVillage.get(v.id) ?? {
                  videos: 0,
                  images: 0,
                };
                return (
                  <tr key={v.id} className="hover:bg-[#FAFBF9]">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {v.thumbnailUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={v.thumbnailUrl}
                            alt={v.name}
                            className="h-10 w-14 shrink-0 rounded-md object-cover border border-[#E3E7E4]"
                          />
                        ) : null}
                        <div>
                          <div className="font-semibold text-[#143025]">
                            {v.name}
                          </div>
                          <div className="mt-0.5 line-clamp-1 text-[11px] text-[#64736B]">
                            {v.shortDescription || v.slug}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-[#5A6761]">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-[#8B9891]" />
                        {regionLabel(v.region)} · {v.province}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-medium text-[#143025]">
                      {counts.images} ảnh · {counts.videos} video
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 font-bold ${
                          v.isVerified
                            ? 'bg-[#E8F4EF] text-[#17634B]'
                            : 'bg-[#FEF3C7] text-[#92400E]'
                        }`}
                      >
                        {v.isVerified ? 'Đang hiển thị' : 'Chờ xác minh'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right space-x-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setVillageFilter(v.id);
                          setSubtab('videos');
                        }}
                        className="rounded-lg border border-[#E3E7E4] px-2.5 py-1 font-semibold text-[#143025] hover:bg-[#F5F6F4]"
                      >
                        Video
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setVillageFilter(v.id);
                          setSubtab('images');
                        }}
                        className="rounded-lg border border-[#E3E7E4] px-2.5 py-1 font-semibold text-[#143025] hover:bg-[#F5F6F4]"
                      >
                        Ảnh
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : subtab === 'videos' ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
          {videos.map((mv) => (
            <div
              key={mv.id}
              className="flex flex-col overflow-hidden rounded-xl border border-[#E3E7E4] bg-white"
            >
              <div className="relative bg-[#F5F6F4]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={mv.thumbnailUrl ?? ''}
                  alt={mv.title ?? 'Video'}
                  className="h-36 w-full object-cover"
                />
                {mv.duration && (
                  <span className="absolute bottom-2 right-2 rounded bg-black/75 px-1.5 py-0.5 text-[11px] font-semibold text-white">
                    {mv.duration}
                  </span>
                )}
              </div>
              <div className="flex flex-1 flex-col gap-2 p-3.5">
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="truncate font-semibold text-[#9A7A3A]">
                    {mv.villageName}
                  </span>
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 font-bold ${
                      mv.isActive
                        ? 'bg-[#E8F4EF] text-[#17634B]'
                        : 'bg-[#FEF3C7] text-[#92400E]'
                    }`}
                  >
                    {mv.isActive ? 'Hiển thị' : 'Đang ẩn'}
                  </span>
                </div>
                <p className="line-clamp-2 text-xs font-bold leading-snug text-[#143025]">
                  {mv.title || mv.caption}
                </p>
                <p className="text-[11px] text-[#64736B]">
                  {mv.licenseCredit || mv.platform || 'YouTube'}
                </p>
                <div className="mt-auto flex items-center gap-2 border-t border-[#EEF1EF] pt-2.5">
                  <button
                    type="button"
                    disabled={busyId === mv.id}
                    onClick={() => void handleToggleMedia(mv)}
                    className="flex-1 rounded-lg border border-[#E3E7E4] py-1.5 text-xs font-semibold text-[#143025] transition hover:bg-[#F5F6F4] disabled:opacity-60"
                  >
                    {mv.isActive ? 'Ẩn video' : 'Hiển thị'}
                  </button>
                  <a
                    href={mv.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#E3E7E4] text-[#17634B] hover:bg-[#E8F4EF]"
                    title="Mở video"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
          {images.map((img) => (
            <div
              key={img.id}
              className="flex flex-col overflow-hidden rounded-xl border border-[#E3E7E4] bg-white"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={img.url}
                alt={img.caption ?? img.villageName}
                className="h-40 w-full object-cover bg-[#F5F6F4]"
              />
              <div className="flex flex-1 flex-col gap-1.5 p-3.5">
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="truncate font-semibold text-[#9A7A3A]">
                    {img.villageName}
                  </span>
                  <span className="rounded bg-[#F5F6F4] px-1.5 py-0.5 uppercase text-[#5A6761]">
                    {img.category}
                  </span>
                </div>
                <p className="line-clamp-2 text-xs font-semibold text-[#143025]">
                  {img.caption || img.title}
                </p>
                <p className="text-[11px] text-[#64736B]">
                  {img.licenseCredit || img.sourceName}
                </p>
                <div className="mt-auto flex items-center gap-2 border-t border-[#EEF1EF] pt-2.5">
                  <button
                    type="button"
                    disabled={busyId === img.id}
                    onClick={() => void handleToggleMedia(img)}
                    className="flex-1 rounded-lg border border-[#E3E7E4] py-1.5 text-xs font-semibold text-[#143025] transition hover:bg-[#F5F6F4] disabled:opacity-60"
                  >
                    {img.isActive ? 'Ẩn ảnh' : 'Hiển thị'}
                  </button>
                  <a
                    href={img.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#E3E7E4] text-[#17634B] hover:bg-[#E8F4EF]"
                    title="Mở ảnh Cloudinary"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
